import supabase from "../config/supabase.js";
/**
 * Convert PostgreSQL time value (HH:mm:ss) to minutes.
 */
const timeToMinutes = (time) => {
  if (!time) return null;

  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
};

/**
 * Get today's weekday name.
 *
 * Example:
 * Sunday
 * Monday
 * Tuesday
 */
const getWeekdayName = (date) => {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
  });
};

/**
 * Check whether today is configured as a weekly off day.
 *
 * Expected attendance_policy.weekly_off_days examples:
 *
 * "Saturday,Sunday"
 * "Saturday, Sunday"
 * "Sunday"
 */
const isWeeklyOffDay = (weeklyOffDays, today) => {
  if (!weeklyOffDays) {
    return false;
  }

  const todayName = getWeekdayName(today);

  const offDays = weeklyOffDays
    .split(",")
    .map((day) => day.trim().toLowerCase())
    .filter(Boolean);

  return offDays.includes(todayName.toLowerCase());
};

/**
 * Process daily absences.
 *
 * Rules:
 *
 * 1. Read attendance policy.
 * 2. Do not process before office_end_time.
 * 3. Skip weekly-off days.
 * 4. Skip holidays.
 * 5. Get active employees.
 * 6. Skip employees who already have attendance.
 * 7. Initialize leave balance if missing.
 * 8. Add one day LOP.
 * 9. Create Absent attendance.
 */
export const processDailyAbsence = async () => {
  const now = new Date();

  const today =
    now.getFullYear() +
    "-" +
    String(now.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(now.getDate()).padStart(2, "0");

  console.log(`[ABSENCE] Processing absences for ${today}`);

  try {
    // --------------------------------------------------
    // 1. Get attendance policy
    // --------------------------------------------------
    const { data: policy, error: policyError } = await supabase
      .from("attendance_policy")
      .select(
        `
        id,
        office_start_time,
        office_end_time,
        grace_period,
        half_day_cutoff_time,
        working_hours,
        weekly_off_days
      `,
      )
      .single();

    if (policyError) {
      throw policyError;
    }

    if (!policy) {
      throw new Error("Attendance policy not found.");
    }

    // --------------------------------------------------
    // 2. Check office end time
    // --------------------------------------------------
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const officeEndMinutes = timeToMinutes(policy.office_end_time);

    if (officeEndMinutes === null) {
      throw new Error("office_end_time is not configured.");
    }

    /**
     * Do not mark employees absent before office end time.
     *
     * Example:
     *
     * office_end_time = 18:00
     *
     * Job runs at 15:00
     * → Stop
     *
     * Job runs at 18:05
     * → Continue
     */
    if (currentMinutes < officeEndMinutes) {
      console.log(
        `[ABSENCE] Office end time ${policy.office_end_time} has not been reached. Skipping.`,
      );

      return;
    }

    // --------------------------------------------------
    // 3. Check weekly off day
    // --------------------------------------------------
    if (isWeeklyOffDay(policy.weekly_off_days, now)) {
      console.log(
        `[ABSENCE] ${today} is a weekly off day (${getWeekdayName(now)}). Skipping.`,
      );

      return;
    }

    // --------------------------------------------------
    // 4. Check holiday
    // --------------------------------------------------
    const { data: holiday, error: holidayError } = await supabase
      .from("holidays")
      .select("id, holiday_name, holiday_date, type")
      .eq("holiday_date", today)
      .maybeSingle();

    if (holidayError) {
      throw holidayError;
    }

    if (holiday) {
      console.log(
        `[ABSENCE] ${today} is a holiday: ${holiday.holiday_name} (${holiday.type}). Skipping.`,
      );

      return;
    }

    // --------------------------------------------------
    // 5. Get active employees
    // --------------------------------------------------
    const { data: employees, error: employeeError } = await supabase
      .from("employees")
      .select("id")
      .eq("status", "Active");

    if (employeeError) {
      throw employeeError;
    }

    if (!employees?.length) {
      console.log("[ABSENCE] No active employees found.");
      return;
    }

    // --------------------------------------------------
    // 6. Process each employee
    for (const employee of employees) {
      try {
        const { data, error } = await supabase.rpc("process_daily_absence", {
          p_employee_id: employee.id,
          p_attendance_date: today,
        });

        if (error) throw error;

        console.log(`[ABSENCE] Employee ${employee.id}:`, data);
      } catch (error) {
        console.error(
          `[ABSENCE] Failed for employee ${employee.id}:`,
          error.message,
        );
      }
    }

    console.log(`[ABSENCE] Completed for ${today}`);
  } catch (error) {
    console.error("[ABSENCE] Job failed:", error.message);
  }
};