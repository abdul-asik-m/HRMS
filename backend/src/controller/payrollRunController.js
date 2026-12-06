import supabase from "../config/supabase.js";
import { createNotification } from "../services/notificationService.js";

// GET ALL RUNS

export const getPayrollRuns = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("payroll_runs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// GET RUN BY ID

export const getPayrollRunById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("payroll_runs")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({
      message: err.message, 
    });
  }
};

export const generatePayroll = async (req, res) => {
  try {
    const { payroll_month } = req.body;
    if (!payroll_month) {
      return res.status(400).json({
        message: "Payroll month is required.",
      });
    }
    const { data: existingRun } = await supabase
      .from("payroll_runs")
      .select("id")
      .eq("payroll_month", payroll_month)
      .maybeSingle();

    if (existingRun) {
      return res.status(400).json({
        message: "Payroll already generated for this month.",
      });
    }

    const { data: employees, error: employeeError } = await supabase
      .from("employees")
      .select("*")
      .eq("status", "Active");

    if (employeeError) throw employeeError;

    if (!employees.length) {
      return res.status(400).json({
        message: "No active employees found.",
      });
    }

    for (const employee of employees) {
      const salary = Number(employee.monthly_salary);

        console.log(employee.first_name);
        console.log(employee.monthly_salary);

      if (!salary) {
        return res.status(400).json({
          message: `Monthly salary is missing for ${employee.first_name}.`,
        });
      }

      const { data: configuration, error: configurationError } = await supabase
        .from("salary_configurations")
        .select("*")
        .lte("min_salary", salary)
        .gte("max_salary", salary)
        .lte("effective_from", payroll_month)
        .order("effective_from", {
          ascending: false,
        })
        .limit(1)
        .single();

      if (configurationError || !configuration) {
        return res.status(400).json({
          message: `Salary configuration is missing for ${employee.first_name}.`,
        });
      }
    }

    // 1. create payroll run
    const { data: payrollRun, error: payrollRunError } = await supabase
      .from("payroll_runs")
      .insert({
        payroll_month,
        status: "Pending",
      })
      .select()
      .single();

    if (payrollRunError) throw payrollRunError;

    // 3. get employee salary
    for (const employee of employees) {
      const salary = Number(employee.monthly_salary);
      console.log("Employee :", employee.first_name);
      console.log("Salary :", salary);

      // 4. find salary configuration
      //     if (!salary) {
      //   console.log("Salary not found.");
      //   continue;
      // }
      const { data: configuration, error: configurationError } = await supabase
        .from("salary_configurations")
        .select("*")
        .lte("min_salary", salary)
        .gte("max_salary", salary)
        .lte("effective_from", payroll_month)
        .order("effective_from", {
          ascending: false,
        })
        .limit(1)
        .single();
      console.log("Configuration :", configuration);
      console.log("Configuration Error :", configurationError);

      // if (configurationError || !configuration) {
      //   console.log(`Salary configuration not found for ${employee.first_name}`);

      //   return res.status(400).json({
      //     message: `Salary configuration is missing for employee ${employee.first_name}. Please configure salary settings first.`,
      //   });
      // }
      // 5. calculate gross salary
      const { data: components, error: componentError } = await supabase
        .from("salary_components")
        .select("*")
        .eq("salary_configuration_id", configuration.id)
        .eq("is_included", true);

      if (componentError) throw componentError;
      const basicSalary = Number(employee.monthly_salary);
      console.log("Basic Salary :", basicSalary);

      const allowanceTotal = components.reduce(
        (total, item) => total + Number(item.amount),
        0,
      );

      const grossSalary = basicSalary + allowanceTotal;

      const year = new Date(payroll_month).getFullYear();

      const { data: leaveBalance, error: leaveError } = await supabase
        .from("leave_balance")
        .select("lop")
        .eq("employee_id", employee.id)
        .eq("year", year)
        .single();

      if (leaveError && leaveError.code !== "PGRST116") {
        throw leaveError;
      }

      const lopDays = Number(leaveBalance?.lop || 0);

      const daysInMonth = new Date(
        new Date(payroll_month).getFullYear(),
        new Date(payroll_month).getMonth() + 1,
        0,
      ).getDate();

      const dailySalary = basicSalary / daysInMonth;

      const lopDeduction = Number((dailySalary * lopDays).toFixed(2));

      console.log({
        employee: employee.first_name,
        lopDays,
        dailySalary,
        lopDeduction,
      });

      // 6. calculate deductions
      const { data: deductions, error: deductionError } = await supabase
        .from("salary_deductions")
        .select("*")
        .eq("salary_configuration_id", configuration.id)
        .eq("is_included", true);

      if (deductionError) throw deductionError;

      const otherDeductions = deductions.reduce(
        (total, item) => total + Number(item.amount),
        0,
      );

      const totalDeductions = Number(
        (otherDeductions + lopDeduction).toFixed(2),
      );

      // 7. calculate net salary

      const netSalary = Number((grossSalary - totalDeductions).toFixed(2));

      // 8. create payroll record
      const { data: payroll, error: payrollError } = await supabase
        .from("payroll")
        .insert([
          {
            employee_id: employee.id,
            payroll_month,
            basic_salary: basicSalary,
            gross_salary: grossSalary,
            deductions: totalDeductions,
            net_salary: netSalary,
            lop_days: lopDays,
            payroll_run_id: payrollRun.id,
            salary_configuration_id: configuration.id,
            status: "Paid",
            paid_at: new Date(),
          },
        ])
        .select()
        .single();
      console.log({
        employee_id: employee.id,
        payroll_month,
        grossSalary,
        totalDeductions,
        netSalary,
      });

      console.log("Payroll Error :", payrollError);
      console.log("Payroll :", payroll);

      if (payrollError) throw payrollError;

      await createNotification({
        title: "Payroll Generated",

        message: "Your payroll has been generated.",

        type: "Payroll",

        role: "Employee",

        employee_id: employee.id,

        reference_id: payroll.id,
      });

      // 9. create payroll items
      for (const component of components) {
        const { error } = await supabase.from("payroll_items").insert([
          {
            payroll_id: payroll.id,
            item_type: "Component",
            item_name: component.component_name,
            amount: component.amount,
          },
        ]);

        if (error) throw error;
      }

      // repeat for all employees
      for (const deduction of deductions) {
        const { error } = await supabase.from("payroll_items").insert([
          {
            payroll_id: payroll.id,
            item_type: "Deduction",
            item_name: deduction.deduction_name,
            amount: deduction.amount,
          },
        ]);

        if (error) throw error;
      }
      if (lopDeduction > 0) {
        const { error } = await supabase.from("payroll_items").insert({
          payroll_id: payroll.id,
          item_type: "Deduction",
          item_name: "Loss Of Pay",
          amount: lopDeduction,
        });

        if (error) throw error;
      }
      if (lopDays > 0) {
        const { error } = await supabase
          .from("leave_balance")
          .update({
            lop: 0,
            updated_at: new Date(),
          })
          .eq("employee_id", employee.id)
          .eq("year", year);

        if (error) throw error;
      }
    }

    // 10. return success
    const { error: updateError } = await supabase
      .from("payroll_runs")
      .update({
        status: "Completed",
        processed_at: new Date(),
      })
      .eq("id", payrollRun.id);

    if (updateError) throw updateError;

    res.json({
      message: "Payroll generated successfully.",
    });

  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
