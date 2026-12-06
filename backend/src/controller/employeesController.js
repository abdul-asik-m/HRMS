import supabase from "../config/supabase.js";
import bcrypt from "bcrypt";

export const getNextEmployeeCode = async (req, res) => {
  try {
    const employeeCode = await generateEmployeeCode();

    res.json({
      employee_code: employeeCode,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// GET
const generateEmployeeCode = async () => {
  const { data, error } = await supabase
    .from("employees")
    .select("employee_code")
    .order("created_at", { ascending: false })
    .limit(1);

  if (error) throw error;

  if (!data.length) {
    return "EMP-1001";
  }

  const lastCode = data[0].employee_code;
  const lastNumber = parseInt(lastCode.split("-")[1]);

  return `EMP-${String(lastNumber + 1).padStart(4, "0")}`;
};

const generatePassword = (employeeCode, dob) => {
  const lastFourDigits = employeeCode.split("-")[1].slice(-4);

  const year = new Date(dob).getFullYear();

  return `${lastFourDigits}${year}`;
};

export const getEmployees = async (req, res) => {
  try {
    const { status } = req.query;

    let query = supabase
      .from("employees")
      .select(
        `
        *,
        departments (
          department_name
        )
      `,
      )
      .order("created_at", { ascending: true });

    if (status) {
      query = query.eq("status", status);
    } else {
      // Default records on initial load
      query = query.in("status", ["Active", "On Leave"]);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// POST
export const createEmployee = async (req, res) => {
  try {
    const employeeData = req.body;

    // Generate Employee Code
    const employeeCode = await generateEmployeeCode();

    employeeData.employee_code = employeeCode;

    // Insert Employee
    const { data: employee, error } = await supabase
      .from("employees")
      .insert(employeeData)
      .select()
      .single();

    if (error) throw error;

    // Generate Password
    const generatedPassword = generatePassword(
      employee.employee_code,
      employee.date_of_birth,
    );

    const hashedPassword = await bcrypt.hash(generatedPassword, 10);

    // Insert User
    const { error: userError } = await supabase.from("users").insert({
      employee_id: employee.id,
      employee_code: employee.employee_code,
      password: hashedPassword,
      role: employee.role,
    });

    if (userError) {
      await supabase.from("employees").delete().eq("id", employee.id);

      throw userError;
    }

    res.status(201).json({
      ...employee,
      password: generatedPassword,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// PUT
export const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const { departments, role, ...employeeData } = req.body;

    // Update other employee fields, if any were submitted.
    if (Object.keys(employeeData).length > 0) {
      const { error } = await supabase
        .from("employees")
        .update(employeeData)
        .eq("id", id);

      if (error) throw error;
    }

    // Update employees.role and users.role together.
    if (role !== undefined) {
      const { error } = await supabase.rpc("update_employee_role", {
        p_employee_id: id,
        p_role: role,
      });

      if (error) throw error;
    }

    return res.json({ message: "Employee updated successfully" });
  } catch (err) {
    console.error("Update employee error:", err.message);
    return res.status(500).json({
      message: "Failed to update employee",
    });
  }
};

// DELETE
export const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("employees")
      .update({
        status: "Inactive",
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: "Employee deactivated successfully.",
      employee: data,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
