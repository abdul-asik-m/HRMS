import express from "express";

import {
  createDeduction,
  getAllDeductions,
  updateDeduction,
  // deleteDeduction,
} from "../controller/salaryDeductionMasterController.js";
import authMiddleware from "../middleware/authmiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  getAllDeductions,
);
router.post(
  "/",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  createDeduction,
);

router.put("/:id", authMiddleware, roleMiddleware("Admin", "HR"), updateDeduction);

// router.delete("/:id", authMiddleware, roleMiddleware("Admin", "HR"), deleteDeduction);

export default router;
