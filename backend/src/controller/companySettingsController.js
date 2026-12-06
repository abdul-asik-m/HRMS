
import supabase from "../config/supabase.js";

export const getCompanySettings = async (req, res) => {
  const { data, error } = await supabase
    .from("company_settings")
    .select("*")
    .single();

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.json(data);
};

export const updateCompanySettings = async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from("company_settings")
    .update(req.body)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.json(data);
};
