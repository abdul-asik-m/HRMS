import supabase from "../config/supabase.js";

// GET ALL

export const getSalaryConfigurations = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("salary_configurations")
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

export const getSalaryConfigurationById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("salary_configurations")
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

// CREATE

export const createSalaryConfiguration = async (req, res) => {
  try {
    console.log("BODY :", req.body);

    const { data, error } = await supabase
      .from("salary_configurations")
      .insert(req.body)
      .select()
      .single();

    if (error) {
      console.log(error);
      throw error;
    }

    res.status(201).json(data);
  } catch (err) {
    console.log(err);

    res.status(500).json({
      message: err.message,
    });
  }
};

// UPDATE

export const updateSalaryConfiguration = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("salary_configurations")
      .update({
        ...req.body,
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

// DELETE

export const deleteSalaryConfiguration = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from("salary_configurations")
      .delete()
      .eq("id", id);

    if (error) throw error;

    res.json({
      message: "Salary configuration deleted successfully.",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
