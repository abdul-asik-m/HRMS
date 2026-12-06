// employeeLeaveController.js

import supabase from "../config/supabase.js";
import { createNotification } from "../services/notificationService.js";
import { initializeLeaveBalance } from "../services/leaveBalanceService.js";

const getCurrentYear = () => {
  return new Date().getFullYear();
};


const isValidDateString = (date) => {
  if (typeof date !== "string") return false;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const [year, month, day] = date.split("-").map(Number);

  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
};


// ======================================================
// GET EMPLOYEE LEAVES
// ======================================================

export const getEmployeeLeaves = async (req, res) => {
  try {
    const employeeId = req.user.employee_id;
    const year = Number(req.query.year) || getCurrentYear();

    // --------------------------------------------------
    // Get leave historys
    // --------------------------------------------------

    const { data: leaveHistory, error: leaveError } = await supabase
      .from("leave_requests")
      .select("*")
      .eq("employee_id", employeeId)
      .order("applied_at", { ascending: false });

    if (leaveError) {
      throw leaveError;
    }

    // --------------------------------------------------
    // Get employee leave balance
    // --------------------------------------------------

    let { data: leaveBalance, error: balanceError } = await supabase
      .from("leave_balance")
      .select(
        `
          id,
          employee_id,
          casual_leave,
          sick_leave,
          earned_leave,
          lop,
          year,
          created_at,
          updated_at
        `,
      )
      .eq("employee_id", employeeId)
      .eq("year", year)
      .maybeSingle();

    if (balanceError) {
      throw balanceError;
    }

    // --------------------------------------------------
    // If balance doesn't exist
    // --------------------------------------------------

    if (!leaveBalance) {
      leaveBalance = await initializeLeaveBalance(employeeId, year);
    }

    // --------------------------------------------------
    // Calculate pending requests
    // --------------------------------------------------

    const pendingRequests = (leaveHistory || []).filter(
      (leave) => leave.status === "Pending",
    ).length;

    // --------------------------------------------------
    // Leave balance comes directly from leave_balance
    // --------------------------------------------------

    const casualLeave = Number(leaveBalance.casual_leave || 0);

    const sickLeave = Number(leaveBalance.sick_leave || 0);

    const earnedLeave = Number(leaveBalance.earned_leave || 0);

    const lop = Number(leaveBalance.lop || 0);

    // Total remaining paid leave
    const leaveBalanceTotal = casualLeave + sickLeave + earnedLeave;

    // --------------------------------------------------
    // Response
    // --------------------------------------------------

    res.status(200).json({
      stats: {
        leaveBalance: leaveBalanceTotal,

        casualLeave,

        sickLeave,

        earnedLeave,

        lop,

        pendingRequests,
      },

      leaveBalance,

      leaveHistory: leaveHistory || [],
    });
  } catch (error) {
    console.error("Get employee leaves error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// ======================================================
// CREATE LEAVE REQUEST
// ======================================================

export const createLeaveRequest = async (req, res) => {
  try {
    const { leave_type, start_date, end_date, is_half_day, reason } = req.body;

    const employeeId = req.user.employee_id;

    // Validate required fields
    if (!leave_type || !start_date || !reason) {
      return res.status(400).json({
        message: "Leave type, start date and reason are required.",
      });
    }

    // Validate start date
    if (!isValidDateString(start_date)) {
      return res.status(400).json({
        message: "Invalid start date. Use YYYY-MM-DD format.",
      });
    }

    // Validate end date for full-day leave
    if (!is_half_day && !isValidDateString(end_date)) {
      return res.status(400).json({
        message: "Invalid end date. Use YYYY-MM-DD format.",
      });
    }

    const year = new Date(start_date).getFullYear();

    // --------------------------------------------------
    // Half day
    // --------------------------------------------------

    const actualEndDate = is_half_day ? start_date : end_date;

    let totalDays = 0.5;

    // --------------------------------------------------
    // Full day / multiple days
    // --------------------------------------------------

    if (!is_half_day) {
      if (!end_date) {
        return res.status(400).json({
          message: "End date is required.",
        });
      }

      const start = new Date(start_date);
      const end = new Date(end_date);

      if (end < start) {
        return res.status(400).json({
          message: "End date cannot be before start date.",
        });
      }

      totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    }

    // --------------------------------------------------
    // Get current leave balance
    // --------------------------------------------------

    let { data: leaveBalance, error: balanceError } = await supabase
      .from("leave_balance")
      .select(
        `
          id,
          employee_id,
          casual_leave,
          sick_leave,
          earned_leave,
          lop,
          year
        `,
      )
      .eq("employee_id", employeeId)
      .eq("year", year)
      .maybeSingle();

    if (balanceError) {
      throw balanceError;
    }

    if (!leaveBalance) {
      return res.status(400).json({
        message: `Leave balance not initialized for ${year}.`,
      });
    }

    // --------------------------------------------------
    // Check available balance
    //
    // IMPORTANT:
    // This does NOT deduct the balance here.
    //
    // Balance is deducted when the leave becomes
    // approved and the daily leave job processes it.
    // --------------------------------------------------

    const balanceMap = {
      "Casual Leave": Number(leaveBalance.casual_leave || 0),

      "Sick Leave": Number(leaveBalance.sick_leave || 0),

      "Earned Leave": Number(leaveBalance.earned_leave || 0),
    };

    // --------------------------------------------------
    // Validate leave type
    // --------------------------------------------------

    if (leave_type !== "Unpaid Leave" && balanceMap[leave_type] === undefined) {
      return res.status(400).json({
        message: `Invalid leave type: ${leave_type}`,
      });
    }

    // --------------------------------------------------
    // Check available paid leave
    // --------------------------------------------------

    if (leave_type !== "Unpaid Leave") {
      const available = balanceMap[leave_type];

      /**
       * We allow the request even if the balance is
       * insufficient because your deductLeave service
       * already supports:
       *
       * Available = 0.5
       * Requested = 1
       * Paid leave = 0.5
       * LOP = 0.5
       *
       * Therefore don't reject the request here.
       */
      console.log(
        `[LEAVE] ${leave_type}: Available=${available}, Requested=${totalDays}`,
      );
    }

    // --------------------------------------------------
    // Create leave request
    // --------------------------------------------------

    const { data, error } = await supabase
      .from("leave_requests")
      .insert({
        employee_id: employeeId,

        leave_type,

        start_date,

        end_date: actualEndDate,

        days: totalDays,

        is_half_day: Boolean(is_half_day),

        reason,
      })
      .select()
      .single();

    if (error) {
      return res.status(400).json({
        message: error.message,
      });
    }

    // --------------------------------------------------
    // Notify HR
    // --------------------------------------------------

    await createNotification({
      title: "New Leave Request",

      message: `${req.user.employee_code} has submitted a leave request.`,

      type: "Leave",

      role: "HR",

      reference_id: data.id,
    });

    // --------------------------------------------------
    // Response
    // --------------------------------------------------

    res.status(201).json({
      message: "Leave request submitted successfully.",

      data,

      balance: {
        casual_leave: Number(leaveBalance.casual_leave || 0),

        sick_leave: Number(leaveBalance.sick_leave || 0),

        earned_leave: Number(leaveBalance.earned_leave || 0),

        lop: Number(leaveBalance.lop || 0),
      },
    });
  } catch (err) {
    console.error("Create leave request error:", err);

    res.status(500).json({
      message: err.message,
    });
  }
};
