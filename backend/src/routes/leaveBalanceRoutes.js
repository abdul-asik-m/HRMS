import express from "express";

import {
  getLeaveBalances,
  getEmployeeLeaveBalance,
  getEmployeeBalanceById,
  initializeLeaveBalances,
} from "../controller/leaveBalanceController.js";

import authMiddleware from "../middleware/authmiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  getLeaveBalances,
);

router.get(
  "/my-balance",
  authMiddleware,
  getEmployeeLeaveBalance,
);

router.get(
  "/employee/:employeeId",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  getEmployeeBalanceById,
);

router.post(
  "/initialize",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  initializeLeaveBalances,
);

export default router;
