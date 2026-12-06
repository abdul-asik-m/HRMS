import supabase from "../config/supabase.js";

// GET ALL

export const getSalaryComponents = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("salary_components")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// GET BY ID

export const getSalaryComponentById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("salary_components")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// GET BY CONFIGURATION ID

export const getSalaryComponentsByConfiguration = async (req, res) => {
  try {
    const { configurationId } = req.params;

    const { data, error } = await supabase
      .from("salary_components")
      .select("*")
      .eq("salary_configuration_id", configurationId);

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// CREATE

export const createSalaryComponent = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("salary_components")
      .insert(req.body)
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

// UPDATE

export const updateSalaryComponent = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("salary_components")
      .update(req.body)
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

// DELETE

export const deleteSalaryComponent = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from("salary_components")
      .delete()
      .eq("id", id);

    if (error) throw error;

    res.json({
      message: "Salary component deleted successfully.",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
