import bcrypt from "bcrypt";
import supabase from "../config/supabase.js";

export const changePassword = async (req, res) => {
  const userId = req.user.id;
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (newPassword !== confirmPassword) {
    return res.status(400).json({
      message: "Passwords do not match",
    });
  }

  const { data: user, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  if (error || !user) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  const valid = await bcrypt.compare(currentPassword, user.password);

  if (!valid) {
    return res.status(400).json({
      message: "Current password is incorrect",
    });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  const { error: updateError } = await supabase
    .from("users")
    .update({
      password: hashedPassword,
    })
    .eq("id", userId);

  if (updateError) {
    return res.status(500).json({
      message: updateError.message,
    });
  }

  res.json({
    message: "Password updated successfully",
  });
};
