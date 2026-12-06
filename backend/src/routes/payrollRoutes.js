import express from "express";

import {
  getPayrolls,
  getPayrollById,
  markPayrollAsPaid,
  deletePayroll,
} from "../controller/payrollController.js";
import authMiddleware from "../middleware/authmiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, roleMiddleware("Admin", "HR"), getPayrolls);
router.get(
  "/:id",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  getPayrollById,
);
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  deletePayroll,
);

export default router;
