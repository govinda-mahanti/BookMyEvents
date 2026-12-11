
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },

    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "Event is required"],
    },

    tickets: {
      type: Number,
      required: [true, "Number of tickets is required"],
      min: [1, "At least one ticket is required"],
      validate: {
        validator: Number.isInteger,
        message: "Ticket quantity must be an integer",
      },
    },

    status: {
      type: String,
      enum: ["confirmed", "cancelled"],
      default: "confirmed",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate booking records for the same user and event.
bookingSchema.index(
  { user: 1, event: 1 },
  { unique: false }
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
