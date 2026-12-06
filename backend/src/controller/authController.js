  // authcontroller.js

  import supabase from "../config/supabase.js";
  import bcrypt from "bcrypt";
  import jwt from "jsonwebtoken";

  // export const register = async (req, res) => {
  //   try {
  //     const { email, password, role } = req.body;

  //     const { data: existingUser } = await supabase
  //       .from("users")
  //       .select("id")
  //       .eq("email", email)
  //       .single();

  //     if (existingUser) {
  //       return res.status(400).json({
  //         message: "User already exists",
  //       });
  //     }

  //     const hashedPassword = await bcrypt.hash(password, 10);

  //     const { data: user, error } = await supabase
  //       .from("users")
  //       .insert([
  //         {
  //           email,
  //           password: hashedPassword,
  //           role: role || "Employee",
  //         },
  //       ])
  //       .select()
  //       .single();

  //     if (error) {
  //       throw error;
  //     }

  //     res.status(201).json(user);
  //   } catch (error) {
  //     res.status(500).json({
  //       message: error.message,
  //     });
  //   }
  // };

  export const login = async (req, res) => {
    try {
      const { employee_code, password } = req.body;

      // Find employee
      const { data: employee, error: empError } = await supabase
        .from("employees")
        .select("id, employee_code, status")
        .eq("employee_code", employee_code)
        .single();

      if (empError || !employee) {
        return res.status(401).json({
          message: "Invalid credentials",
        });
      }

      // Find user using employee_id
      const { data: user, error: userError } = await supabase
        .from("users")
        .select("*")
        .eq("employee_id", employee.id)
        .single();

      if (userError || !user) {
        return res.status(401).json({
          message: "Invalid credentials",
        });
      }

      if (employee.status !== "Active") {
        return res.status(403).json({
          message: "Your account is inactive. Please contact HR.",
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);      
      if (!isMatch) {
        return res.status(401).json({
          message: "Invalid credentials",
        });
      }
      
      const token = jwt.sign(
        {
          id: user.id,
          employee_id: user.employee_id,
          employee_code: user.employee_code,
          role: user.role,
        },
        process.env.JWT_SECRET,
        {
          expiresIn: "1d",
        },
      );

      res.json({
        token,
        role: user.role,
        employee_code: user.employee_code,
      });
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  };
