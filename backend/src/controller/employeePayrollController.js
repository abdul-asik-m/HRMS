import supabase from "../config/supabase.js";

export const getEmployeePayroll = async (req, res) => {
  try {
    const employeeId = req.user.employee_id;

    const { data, error } = await supabase
      .from("payroll")
      .select(
        `
        *,
        employees(
          *,
          departments(
            department_name
          )
        ),
        payroll_items(*)
      `,
      )
      .eq("employee_id", employeeId)
      .order("payroll_month", {
        ascending: false,
      });

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
