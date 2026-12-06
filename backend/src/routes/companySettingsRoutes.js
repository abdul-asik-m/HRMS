// routes/companySettingsRoutes.js

import express from "express";
import { getCompanySettings, updateCompanySettings } from "../controller/companySettingsController.js";
import authMiddleware from "../middleware/authmiddleware.js";
const router = express.Router();
import roleMiddleware from "../middleware/roleMiddleware.js";

router.get(
  "/",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  getCompanySettings,
);
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  updateCompanySettings,
);

export default router;
