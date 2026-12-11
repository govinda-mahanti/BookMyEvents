
import mongoose from "mongoose";
import Booking from "../models/booking.model.js";
import Event from "../models/event.model.js";

// POST /api/events/:id/book
// Book tickets for an event
export const bookEvent = async (req, res, next) => {
  let bookedEvent = null;

  try {
    const { id } = req.params;
    const { tickets } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    if (
      !Number.isInteger(tickets) ||
      tickets <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Tickets must be a positive integer",
      });
    }

    // Atomically reserve seats only if enough are available
    bookedEvent = await Event.findOneAndUpdate(
      {
        _id: id,
        date: { $gt: new Date() },
        availableSeats: { $gte: tickets },
      },
      {
        $inc: { availableSeats: -tickets },
      },
      {
        returnDocument: "after",
      }
    );

    if (!bookedEvent) {
      const event = await Event.findById(id);

      if (!event) {
        return res.status(404).json({
          success: false,
          message: "Event not found",
        });
      }

      if (event.date <= new Date()) {
        return res.status(400).json({
          success: false,
          message: "Cannot book a past event",
        });
      }

      return res.status(400).json({
        success: false,
        message: "Not enough seats available",
      });
    }

    // Create booking after reserving seats
    const booking = await Booking.create({
      user: req.user._id,
      event: bookedEvent._id,
      tickets,
    });

    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      booking,
    });
  } catch (error) {
    // Restore seats if booking creation fails
    if (bookedEvent) {
      await Event.updateOne(
        { _id: bookedEvent._id },
        { $inc: { availableSeats: tickets } }
      );
    }

    next(error);
  }
};

// POST /api/events/:id/add-seats
// Admin can add seats to an event
export const addSeats = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { seats } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    if (!Number.isInteger(seats) || seats <= 0) {
      return res.status(400).json({
        success: false,
        message: "Seats must be a positive integer",
      });
    }

    const event = await Event.findByIdAndUpdate(
      id,
      {
        $inc: {
          totalSeats: seats,
          availableSeats: seats,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Seats added successfully",
      event,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/bookings/me
// Get bookings of the logged-in user
export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({
      user: req.user._id,
    })
      .populate("event")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/bookings/:id/cancel
// Cancel a booking owned by the logged-in user
export const cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot cancel another user's booking",
      });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Booking is already cancelled",
      });
    }

    // Change status only if the booking is still confirmed
    const cancelledBooking = await Booking.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id,
        status: "confirmed",
      },
      {
        $set: { status: "cancelled" },
      },
      {
        returnDocument: "after",
      }
    );

    if (!cancelledBooking) {
      return res.status(400).json({
        success: false,
        message: "Booking is already cancelled",
      });
    }

    // Restore the cancelled tickets to the event
    await Event.updateOne(
      { _id: cancelledBooking.event },
      {
        $inc: {
          availableSeats: cancelledBooking.tickets,
        },
      }
    );

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      booking: cancelledBooking,
    });
  } catch (error) {
    next(error);
  }
};
