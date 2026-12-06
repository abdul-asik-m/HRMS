import express from "express";

import {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from "../controller/announcementController.js";

import authMiddleware from "../middleware/authmiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  getAnnouncements,
);

router.post(
  "/",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  createAnnouncement,
);

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  updateAnnouncement,
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("Admin", "HR"),
  deleteAnnouncement,
);

export default router;
