import supabase from "../config/supabase.js";
import { initializeLeaveBalance } from "./leaveBalanceService.js";

const leaveTypeToColumn = {
  "Casual Leave": "casual_leave",
  "Sick Leave": "sick_leave",
  "Earned Leave": "earned_leave",
};

export const deductLeave = async ({ employeeId, leaveType, days, year }) => {
  // Unpaid Leave directly becomes LOP
  if (leaveType === "Unpaid Leave") {
    const balance = await initializeLeaveBalance(employeeId, year);

    const { data, error } = await supabase
      .from("leave_balance")
      .update({
        lop: Number(balance.lop || 0) + Number(days),
        updated_at: new Date(),
      })
      .eq("id", balance.id)
      .select()
      .single();

    if (error) throw error;

    return data;
  }

  const column = leaveTypeToColumn[leaveType];

  if (!column) {
    throw new Error(`Invalid leave type: ${leaveType}`);
  }

  const balance = await initializeLeaveBalance(employeeId, year);

  const available = Number(balance[column] || 0);
  const requested = Number(days);

  // Leave available enough
  if (available >= requested) {
    const newBalance = available - requested;

    const { data, error } = await supabase
      .from("leave_balance")
      .update({
        [column]: newBalance,
        updated_at: new Date(),
      })
      .eq("id", balance.id)
      .select()
      .single();

    if (error) throw error;

    return data;
  }

  // Leave partially available
  // Example:
  // Available = 0.5
  // Requested = 1
  // LOP = 0.5
  const remaining = requested - available;

  const { data, error } = await supabase
    .from("leave_balance")
    .update({
      [column]: 0,
      lop: Number(balance.lop || 0) + remaining,
      updated_at: new Date(),
    })
    .eq("id", balance.id)
    .select()
    .single();

  if (error) throw error;

  return data;
};
