// services/leaveBalanceService.js

import supabase from "../config/supabase.js";

export const getCurrentYear = () => {
  return new Date().getFullYear();
};

/**
 * Initialize leave balance for one employee.
 *
 * If the employee already has a balance for that year,
 * return the existing balance.
 *
 * Otherwise, create it from the current leave policy.
 */
export const initializeLeaveBalance = async (
  employeeId,
  year = getCurrentYear(),
) => {
  // ---------------------------------------------
  // 1. Check existing balance
  // ---------------------------------------------

  const {
    data: existingBalance,
    error: existingError,
  } = await supabase
    .from("leave_balance")
    .select("*")
    .eq("employee_id", employeeId)
    .eq("year", year)
    .maybeSingle();

  if (existingError) {
    throw existingError;
  }

  // Already initialized
  if (existingBalance) {
    return existingBalance;
  }

  // ---------------------------------------------
  // 2. Get leave policy
  // ---------------------------------------------

  const {
    data: policy,
    error: policyError,
  } = await supabase
    .from("leave_policy")
    .select(`
(id,
  casual_leave,
  sick_leave,
  earned_leave`)
    .single();

  if (policyError) {
    throw policyError;
  }

  if (!policy) {
    throw new Error(
      "Leave policy has not been configured.",
    );
  }

  // ---------------------------------------------
  // 3. Create employee leave balance
  // ---------------------------------------------

  const {
    data: newBalance,
    error: insertError,
  } = await supabase
    .from("leave_balance")
    .insert({
      employee_id: employeeId,
      casual_leave: Number(policy.casual_leave || 0),
      sick_leave: Number(policy.sick_leave || 0),
      earned_leave: Number(policy.earned_leave || 0),
      lop: 0,
      year,
    })
    .select()
    .single();

  if (insertError) {
    throw insertError;
  }

  return newBalance;
};

// // services/leaveBalanceService.js

// import supabase from "../config/supabase.js";

// export const getCurrentYear = () => {
//   return new Date().getFullYear();
// };

// /**
//  * Initialize leave balance for one employee.
//  *
//  * The balance is created from the current leave policy.
//  *
//  * If the employee already has a balance for that year,
//  * the existing balance is returned.
//  */
// export const initializeLeaveBalance = async (
//   employeeId,
//   year = getCurrentYear(),
// ) => {
//   // ---------------------------------------------
//   // 1. Check whether balance already exists
//   // ---------------------------------------------

//   const {
//     data: existingBalance,
//     error: existingError,
//   } = await supabase
//     .from("leave_balance")
//     .select("*")
//     .eq("employee_id", employeeId)
//     .eq("year", year)
//     .maybeSingle();

//   if (existingError) {
//     throw existingError;
//   }

//   // Already initialized
//   if (existingBalance) {
//     return existingBalance;
//   }

//   // ---------------------------------------------
//   // 2. Get current leave policy
//   // ---------------------------------------------

//   const {
//     data: policy,
//     error: policyError,
//   } = await supabase
//     .from("leave_policy")
//     .select(`;
// (id,
//   casual_leave,
//   sick_leave,
//   earned_leave`)
//     .single();

//   if (policyError) {
//     throw policyError;
//   }

//   if (!policy) {
//     throw new Error(
//       "Leave policy has not been configured.",
//     );
//   }

//   // ---------------------------------------------
//   // 3. Create employee leave balance
//   // ---------------------------------------------

//   const {
//     data: newBalance,
//     error: insertError,
//   } = await supabase
//     .from("leave_balance")
//     .insert({
//       employee_id: employeeId,

//       // Initialize from leave policy
//       casual_leave: Number(policy.casual_leave || 0),

//       sick_leave: Number(policy.sick_leave || 0),

//       earned_leave: Number(policy.earned_leave || 0),

//       // New employee starts with zero LOP
//       lop: 0,

//       year,
//     })
//     .select()
//     .single();

//   if (insertError) {
//     throw insertError;
//   }

//   return newBalance;
// };
