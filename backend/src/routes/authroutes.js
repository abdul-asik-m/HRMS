// authroutes.js

import express from "express";
import { login } from "../controller/authController.js";
import { loginLimiter } from "../middleware/rateLimiter.js";
import authMiddleware from "../middleware/authmiddleware.js";
import { getEmployees } from "../controller/employeesController.js";

const router = express.Router();

// router.post("/register", register);
router.post("/login", loginLimiter, login);
// router.get("/employees", authMiddleware, getEmployees);

export default router;
