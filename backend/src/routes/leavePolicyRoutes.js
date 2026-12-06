// routes/leavePolicyRoutes.js

import express from "express";

import { getLeavePolicy, updateLeavePolicy } from "../controller/leavePolicyController.js";
import authMiddleware from "../middleware/authmiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, roleMiddleware("Admin", "HR"), getLeavePolicy);
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  updateLeavePolicy,
);

export default router;
