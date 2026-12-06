import jwt from "jsonwebtoken";
import supabase from "../config/supabase.js";

const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "No token provided",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get the current user and authoritative role from the database.
    const { data: user, error: userError } = await supabase
      .from("users")
      .select("id, employee_id, role")
      .eq("id", decoded.id)
      .maybeSingle();

    if (userError) throw userError;

    if (!user) {
      return res.status(401).json({
        message: "Account not found. Please sign in again.",
      });
    }

    // Check current employee status, not the status in the JWT.
    const { data: employee, error: employeeError } = await supabase
      .from("employees")
      .select("status")
      .eq("id", user.employee_id)
      .maybeSingle();

    if (employeeError) throw employeeError;

    if (!employee || employee.status !== "Active") {
      return res.status(403).json({
        message: "Your account is inactive. Please contact HR.",
      });
    }

    // Use fresh database values for authorization.
    req.user = {
      ...decoded,
      id: user.id,
      employee_id: user.employee_id,
      role: user.role,
    };

    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        message: "Invalid or expired token",
      });
    }

    console.error("Authentication middleware error:", error.message);

    return res.status(500).json({
      message: "Authentication could not be completed",
    });
  }
};

export default authMiddleware;
