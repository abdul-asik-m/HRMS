// routes/attendanceRoutes.js

import express from "express";

import {
  getAttendance,
  getEmployeeAttendance,
  signInAttendance,
  signOutAttendance,
} from "../controller/attendanceController.js";

import authMiddleware from "../middleware/authmiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, roleMiddleware("Admin", "HR"), getAttendance);

router.get("/employee", authMiddleware, getEmployeeAttendance);

router.post("/sign-in", authMiddleware, signInAttendance);

router.post("/sign-out", authMiddleware, signOutAttendance);

export default router;

