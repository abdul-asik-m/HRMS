import supabase from "../config/supabase.js";

// GET ALL PAYROLLS

export const getPayrolls = async (req, res) => {
  try {
    const { month } = req.query;

    // Current month (YYYY-MM-01)
    const today = new Date();

    const year = today.getFullYear();
    const get_month = String(today.getMonth() + 1).padStart(2, "0");

    const currentMonth = `${year}-${get_month}-01`;

    let query = supabase.from("payroll").select(
      `
        *,
        employees(
          *,
          departments(
            department_name
          )
        ),
        payroll_items(
          *
        )
      `,
    );

    // Initial load -> current month's payroll
    if (!month) {
      query = query.eq("payroll_month", currentMonth);
    }

    // Selected month
    if (month) {
      query = query.eq("payroll_month", month);
    }

    const { data, error } = await query.order("created_at", {
      ascending: false,
    });

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// GET PAYROLL BY ID
export const getPayrollById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("payroll")
      .select(
        `
        *,
        employees(
          *,
          departments(
            department_name
          )
        ),
        payroll_items(
          *
        )
      `,
      )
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
// MARK AS PAID

export const markPayrollAsPaid = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("payroll")
      .update({
        status: "Paid",
        paid_at: new Date(),
        updated_at: new Date(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE

export const deletePayroll = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase.from("payroll").delete().eq("id", id);

    if (error) throw error;

    res.json({
      message: "Payroll deleted successfully.",
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
