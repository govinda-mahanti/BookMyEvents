
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import connectDB from "./config/db.js";

import errorHandler from "./middlewares/error.middleware.js";
import notFound from "./middlewares/notFound.middleware.js";

import authRoutes from "./routes/auth.routes.js";
import eventRoutes from "./routes/event.routes.js";
import bookingRoutes from "./routes/booking.routes.js";

const app = express();

// Security
app.use(helmet());

// CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logger
app.use(morgan("dev"));

// Health check (does not require database)
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Event Booking API is running",
  });
});

// Database connection middleware
app.use("/api", async (req, res, next) => {
  if (process.env.NODE_ENV === "test") {
    return next();
  }

  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("DB connection error:", error.message);
    next(error);
  }
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;
