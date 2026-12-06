import supabase from "../config/supabase.js";

export const getDashboard = async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    // Logged in employee's name
    const { data: employee } = await supabase
      .from("employees")
      .select("first_name")
      .eq("id", req.user.employee_id)
      .single();

    const [
      { count: totalEmployees },
      { count: pendingLeaves },
      { count: presentToday },
      { count: totalDepartments },
      { data: upcomingHolidays },
      { data: recentAnnouncements },
      { data: recentLeaveRequests, error: recentLeaveRequestsError },
      { data: nextPayroll },
    ] = await Promise.all([
      // Total employees
      supabase
        .from("employees")
        .select("*", { count: "exact", head: true })
        .eq("status", "Active"),

      // Pending leaves
      supabase
        .from("leave_requests")
        .select("*", { count: "exact", head: true })
        .eq("status", "Pending"),

      // Present today
      supabase
        .from("attendance")
        .select("*", { count: "exact", head: true })
        .eq("attendance_date", today)
        .in("status", ["Present", "Late", "Half Day"]),

      // Departments
      supabase.from("departments").select("*", { count: "exact", head: true }),

      // Upcoming holidays
      supabase
        .from("holidays")
        .select("*")
        .gte("holiday_date", today)
        .order("holiday_date")
        .limit(4),

      // Recent announcements
      supabase
        .from("announcements")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(3),

      // Recent leave requests
      supabase
        .from("leave_requests")
        .select(
          `
    leave_type,
    start_date,
    end_date,
    status,
    employees (
      first_name
    )
  `,
        )
        .eq("status", "Pending")
        .limit(3),

      // Next payroll date
      supabase
        .from("payroll")
        .select("pay_date")
        .gte("pay_date", today)
        .order("pay_date")
        .limit(1),
    ]);



    const absentToday = (totalEmployees || 0) - (presentToday || 0);

    res.json({
      userName: employee?.first_name ?? "",
      role: req.user.role,
      totalEmployees,
      presentToday,
      absentToday,
      pendingLeaves,
      totalDepartments,
      nextPayroll: nextPayroll?.[0]?.pay_date || null,
      upcomingHolidays,
      recentAnnouncements,
      recentLeaveRequests,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
