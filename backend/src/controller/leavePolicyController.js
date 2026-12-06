import supabase from "../config/supabase.js";

export const getLeavePolicy = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("leave_policy")
      .select("*")
      .single();

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

export const updateLeavePolicy = async (req, res) => {
  try {
    const { id } = req.params;

    const { casual_leave, sick_leave, earned_leave } = req.body;

    const { data, error } = await supabase
      .from("leave_policy")
      .update({
        casual_leave,
        sick_leave,
        earned_leave,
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
