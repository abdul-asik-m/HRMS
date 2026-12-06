import express from "express";
import authMiddleware from "../middleware/authmiddleware.js";
import {
  getDepartments,
  addDepartment,
  updateDepartment,
  deleteDepartment,
} from "../controller/departmentController.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, getDepartments);

router.post("/", authMiddleware, roleMiddleware("Admin", "HR"), addDepartment);

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  updateDepartment,
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  deleteDepartment,
);

export default router;
