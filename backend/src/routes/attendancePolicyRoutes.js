import express from "express";

import { getAttendancePolicy, updateAttendancePolicy } from "../controller/attendancePolicyController.js";
import authMiddleware from "../middleware/authmiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, getAttendancePolicy);
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  updateAttendancePolicy,
);

export default router;
