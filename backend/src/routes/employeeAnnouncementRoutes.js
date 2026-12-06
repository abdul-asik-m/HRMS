import express from "express";
import { getEmployeeAnnouncements } from "../controller/employeeAnnouncementController.js";

import authMiddleware from "../middleware/authmiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  roleMiddleware("Employee", "HR"),
  getEmployeeAnnouncements,
);

export default router;
