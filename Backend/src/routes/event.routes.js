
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

// All event routes require authentication
router.use(protect);

// Admin routes
router.post("/", protect, adminOnly, upload.single("image"), createEvent);
router.put("/:id", protect, adminOnly, upload.single("image"), updateEvent);
router.delete("/:id", adminOnly, deleteEvent);

// User routes
router.get("/", getAllEvents);
router.get("/search", searchEvents);

export default router;
