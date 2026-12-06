import bcrypt from "bcrypt";
import supabase from "../config/supabase.js";

// Leave Policy

export const getLeavePolicy = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("leave_policy")
      .select("*")
      .order("id", { ascending: false })
      .limit(1)
      .single();

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// Company Policy

export const getCompanyPolicy = async (req, res) => {
  try {
    const policies = [
      {
        title: "Working Hours",
        description:
          "Employees are expected to work from 9 AM to 6 PM, Monday to Friday.",
      },
      {
        title: "Work From Home",
        description:
          "Employees may work remotely with prior approval from their manager.",
      },
      {
        title: "Code of Conduct",
        description:
          "Maintain professionalism and respect in all workplace interactions.",
      },
      {
        title: "Data Security",
        description:
          "Do not share company information with unauthorized individuals.",
      },
    ];

    res.json(policies);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// Change Password

export const changeEmployeePassword = async (req, res) => {
  try {
    const userId = req.user.id;

    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match.",
      });
    }

    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .single();

    if (error || !user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    const validPassword = await bcrypt.compare(currentPassword, user.password);

    if (!validPassword) {
      return res.status(400).json({
        message: "Current password is incorrect.",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const { error: updateError } = await supabase
      .from("users")
      .update({
        password: hashedPassword,
      })
      .eq("id", userId);

    if (updateError) throw updateError;

    res.json({
      message: "Password updated successfully.",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
