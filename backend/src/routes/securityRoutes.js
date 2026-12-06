import express from "express";
import { changePassword } from "../controller/securityController.js";
import authMiddleware from "../middleware/authmiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.put(
  "/change-password",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  changePassword,
);

export default router;
