import supabase from "../config/supabase.js";

export const getAttendancePolicy = async (req, res) => {
  const { data, error } = await supabase
    .from("attendance_policy")
    .select("*")
    .single();

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.json(data);
};

export const updateAttendancePolicy = async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from("attendance_policy")
    .update(req.body)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.json(data);
};
