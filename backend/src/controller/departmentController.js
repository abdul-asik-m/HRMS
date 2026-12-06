import supabase from "../config/supabase.js";

export const getDepartments = async (req, res) => {
  try {
    const [{ data: departments }, { data: employees }] = await Promise.all([
      supabase.from("departments").select("*").order("department_name"),

      supabase.from("employees").select("department_id"),
    ]);

    const employeeCounts = employees.reduce((acc, emp) => {
      acc[emp.department_id] = (acc[emp.department_id] || 0) + 1;
      return acc;
    }, {});

    const result = departments.map((dept) => ({
      ...dept,
      employees: employeeCounts[dept.id] || 0,
    }));

    res.json(result);
  } catch (err) {
    console.log(err);

    res.status(500).json({
      message: err.message,
    });
  }
};

export const addDepartment = async (req, res) => {
  try {
    const { department_name, department_head, description } = req.body;

    const { data, error } = await supabase
      .from("departments")
      .insert({
        department_name,
        department_head,
        description,
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

export const updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    const { department_name, department_head, description } = req.body;

    const { data, error } = await supabase
      .from("departments")
      .update({
        department_name,
        department_head,
        description,
        updated_at: new Date(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

export const deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if employees exist
    const { data: employees, error: employeeError } = await supabase
      .from("employees")
      .select("id")
      .eq("department_id", id)
      .limit(1);

    if (employeeError) throw employeeError;

    if (employees.length > 0) {
      return res.status(400).json({
        message:
          "Cannot delete department. Employees are assigned to this department.",
      });
    }

    const { error } = await supabase.from("departments").delete().eq("id", id);

    if (error) throw error;

    res.json({
      message: "Department deleted successfully.",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
