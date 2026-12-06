import express from "express";
import authMiddleware from "../middleware/authmiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { getEmployeeDashboard } from "../controller/employeeDashboardController.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  roleMiddleware("Employee", "HR"),
  getEmployeeDashboard,
);

export default router;
