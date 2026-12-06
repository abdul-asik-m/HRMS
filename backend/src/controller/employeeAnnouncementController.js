    import supabase from "../config/supabase.js";

    export const getEmployeeAnnouncements = async (req, res) => {
      try {
        const employeeId = req.user.employee_id;

        // Get employee's department information
        const { data: employee, error: employeeError } = await supabase
          .from("employees")
          .select(
            `
            department_id,
            departments (
              department_name
            )
          `,
          )
          .eq("id", employeeId)
          .single();

        if (employeeError) throw employeeError;

        const departmentId = employee.department_id;
        const departmentName = employee.departments?.department_name;

        // Fetch announcements
        const { data, error } = await supabase
          .from("announcements")
          .select(
            `
            *,
            employees (
              employee_code,
              first_name
            )
          `,
          )
          .eq("status", "Published")
          .or(`department.cs.{"All"},department.cs.{"${departmentId}"}`)
          .order("created_at", {
            ascending: false,
          });

        if (error) throw error;

        res.status(200).json(data);
      } catch (err) {
        console.error("Employee Announcement Error:", err);

        res.status(500).json({
          message: err.message,
        });
      }
    };
