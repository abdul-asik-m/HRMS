// employeeLeaveRoutes.js

import express from "express";

import authMiddleware from "../middleware/authmiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  getEmployeeLeaves,
  createLeaveRequest,
} from "../controller/employeeLeaveController.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  roleMiddleware("Employee", "HR"),
  getEmployeeLeaves,
);

router.post(
  "/",
  authMiddleware,
  roleMiddleware("Employee", "HR"),
  createLeaveRequest,
);

// router.delete("/:id", authMiddleware, deleteAnnouncement);

export default router;
