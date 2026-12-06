import supabase from "../config/supabase.js";
import { deductLeave } from "../services/leaveDeductionService.js";
import { initializeLeaveBalance } from "../services/leaveBalanceService.js";

/* =========================================================
   DATE HELPERS
========================================================= */

const getToday = () => {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getWeekdayName = (date) => {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
  });
};

const isWeeklyOffDay = (weeklyOffDays, date) => {
  if (!weeklyOffDays) {
    return false;
  }

  const todayName = getWeekdayName(date);

  const offDays = String(weeklyOffDays)
    .split(",")
    .map((day) => day.trim().toLowerCase())
    .filter(Boolean);

  return offDays.includes(todayName.toLowerCase());
};

/* =========================================================
   DAILY LEAVE PROCESSING
========================================================= */

export const processDailyLeaves = async () => {
  const now = new Date();

  const today = getToday();
  const year = now.getFullYear();

  console.log(`[LEAVE] Processing approved leaves for ${today}`);

  try {
    /* =====================================================
       1. GET ATTENDANCE POLICY
    ===================================================== */

    const { data: policy, error: policyError } = await supabase
      .from("attendance_policy")
      .select("weekly_off_days")
      .limit(1)
      .maybeSingle();

    if (policyError) {
      throw policyError;
    }

    if (!policy) {
      throw new Error("Attendance policy not found.");
    }

    /* =====================================================
       2. CHECK WEEKLY OFF
    ===================================================== */

    if (isWeeklyOffDay(policy.weekly_off_days, now)) {
      console.log(
        `[LEAVE] ${today} is a weekly off day (${getWeekdayName(
          now,
        )}). Skipping leave processing.`,
      );

      return;
    }

    /* =====================================================
       3. CHECK HOLIDAY
    ===================================================== */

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
        `[LEAVE] ${today} is a holiday: ${holiday.holiday_name} (${holiday.type}). Skipping leave processing.`,
      );

      return;
    }

    /* =====================================================
       4. GET APPROVED LEAVES
    ===================================================== */

    const { data: leaves, error: leaveError } = await supabase
      .from("leave_requests")
      .select(
        `
        id,
        employee_id,
        leave_type,
        is_half_day,
        start_date,
        end_date
      `,
      )
      .eq("status", "Approved")
      .lte("start_date", today)
      .gte("end_date", today);

    if (leaveError) {
      throw leaveError;
    }

    if (!leaves?.length) {
      console.log(`[LEAVE] No approved leaves found for ${today}.`);
      return;
    }

    /* =====================================================
       5. PROCESS EACH LEAVE
    ===================================================== */

    for (const leave of leaves) {
      try {
        // Make sure leave balance exists
        await initializeLeaveBalance(leave.employee_id, year);

        // Check today's attendance
        const { data: attendance, error: attendanceError } = await supabase
          .from("attendance")
          .select("id, status, check_in, leave_processed")
          .eq("employee_id", leave.employee_id)
          .eq("attendance_date", today)
          .maybeSingle();

        if (attendanceError) {
          throw attendanceError;
        }

        // Employee checked in: mark Present and do not deduct leave
        if (attendance?.check_in) {
          if (attendance.status !== "Present") {
            const { error: updateError } = await supabase
              .from("attendance")
              .update({
                status: "Present",
                leave_processed: false,
              })
              .eq("id", attendance.id);

            if (updateError) {
              throw updateError;
            }
          }

          console.log(
            `[LEAVE] Employee ${leave.employee_id} checked in. Marked Present; leave deduction skipped.`,
          );

          continue;
        }

        // Already processed as leave
        if (attendance?.leave_processed === true) {
          console.log(
            `[LEAVE] Employee ${leave.employee_id} already processed. Skipping.`,
          );

          continue;
        }

        /* =================================================
           HALF DAY / FULL DAY
        ================================================= */

        const leaveDays = leave.is_half_day ? 0.5 : 1;

        /* =================================================
           DEDUCT PAID LEAVE / ADD LOP
        ================================================= */

        await deductLeave({
          employeeId: leave.employee_id,
          leaveType: leave.leave_type,
          days: leaveDays,
          year,
        });

        /* =================================================
           CREATE OR UPDATE ATTENDANCE
        ================================================= */

        if (!attendance) {
          const { error: insertError } = await supabase
            .from("attendance")
            .insert({
              employee_id: leave.employee_id,
              attendance_date: today,
              status: "Leave",
              leave_processed: true,
            });

          if (insertError) {
            throw insertError;
          }
        } else {
          const { error: updateError } = await supabase
            .from("attendance")
            .update({
              status: "Leave",
              leave_processed: true,
            })
            .eq("id", attendance.id);

          if (updateError) {
            throw updateError;
          }
        }

        console.log(
          `[LEAVE] Employee ${leave.employee_id} processed successfully.`,
        );
      } catch (error) {
        console.error(
          `[LEAVE] Failed for employee ${leave.employee_id}:`,
          error.message,
        );
      }
    }

    console.log(`[LEAVE] Completed for ${today}`);
  } catch (error) {
    console.error("[LEAVE] Job failed:", error.message);
  }
};
