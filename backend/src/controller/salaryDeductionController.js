import supabase from "../config/supabase.js";

// GET ALL

export const getSalaryDeductions = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("salary_deductions")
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

export const getSalaryDeductionById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("salary_deductions")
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

export const getSalaryDeductionsByConfiguration = async (req, res) => {
  try {
    const { configurationId } = req.params;

    const { data, error } = await supabase
      .from("salary_deductions")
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

export const createSalaryDeduction = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("salary_deductions")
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

export const updateSalaryDeduction = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("salary_deductions")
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

export const deleteSalaryDeduction = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from("salary_deductions")
      .delete()
      .eq("id", id);

    if (error) throw error;

    res.json({
      message: "Salary deduction deleted successfully.",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
