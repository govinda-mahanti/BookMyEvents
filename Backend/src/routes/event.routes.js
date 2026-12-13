import express from "express";
import upload from "../middlewares/upload.middleware.js";

import {
  createEvent,
  getAllEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
} from "../controllers/event.controller.js";

import {
  protect,
  adminOnly,
} from "../middlewares/auth.middleware.js";

const router = express.Router();

// Public routes - no login required
router.get("/", getAllEvents);
router.get("/search", searchEvents);

// Admin routes - login + admin role required
router.post("/", protect, adminOnly, upload.single("image"), createEvent);
router.put("/:id", protect, adminOnly, upload.single("image"), updateEvent);
router.delete("/:id", protect, adminOnly, deleteEvent);

export default router;
