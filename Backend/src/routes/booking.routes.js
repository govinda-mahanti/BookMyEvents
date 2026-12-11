
import express from "express";

import {
  bookEvent,
  addSeats,
  getMyBookings,
  cancelBooking,
} from "../controllers/booking.controller.js";

import {
  protect,
  adminOnly,
} from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(protect);

// Bookings for events
router.post("/events/:id/book", bookEvent);
router.post("/events/:id/add-seats", adminOnly, addSeats);

// User bookings
router.get("/bookings/me", getMyBookings);
router.post("/bookings/:id/cancel", cancelBooking);

export default router;
