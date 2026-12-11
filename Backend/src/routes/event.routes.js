
import express from "express";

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
router.post("/", adminOnly, createEvent);
router.put("/:id", adminOnly, updateEvent);
router.delete("/:id", adminOnly, deleteEvent);

// User routes
router.get("/", getAllEvents);
router.get("/search", searchEvents);

export default router;
