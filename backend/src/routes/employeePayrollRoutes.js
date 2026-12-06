import express from "express";
import authMiddleware from "../middleware/authmiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { getEmployeePayroll } from "../controller/employeePayrollController.js";


const router = express.Router();

router.get(
  "/",
  authMiddleware,
  roleMiddleware("Employee", "HR"),
  getEmployeePayroll,
);

export default router;
