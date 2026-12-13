
import mongoose from "mongoose";
import Event from "../models/event.model.js";
import cloudinary from "../config/cloudinary.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";

// POST /api/events
// Admin only

export const createEvent = async (req, res, next) => {
  try {
    const {
      name,
      description,
      venue,
      category,
      date,
      price,
      totalSeats,
    } = req.body;

    // Validate required fields
    if (
      !name ||
      !description ||
      !venue ||
      !category ||
      !date ||
      price === undefined ||
      totalSeats === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "All event fields are required",
      });
    }

    const eventDate = new Date(date);

    if (Number.isNaN(eventDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid event date",
      });
    }

    // Optional image upload
    let image = {
      url: null,
      public_id: null,
    };

    if (req.file) {
      image = await uploadToCloudinary(req.file.buffer);
    }

    const event = await Event.create({
      name,
      description,
      venue,
      category,
      date: eventDate,
      price,
      totalSeats,
      image,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Event created successfully",
      event,
    });
  } catch (error) {
    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

// GET /api/events
// Get all upcoming events
export const getAllEvents = async (req, res, next) => {
  try {
    const events = await Event.find({
      date: { $gte: new Date() },
    }).sort({ date: 1 });

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/events/search
// Search events using filters
export const searchEvents = async (req, res, next) => {
  try {
    const {
      name,
      venue,
      category,
      startDate,
      endDate,
      minPrice,
      maxPrice,
    } = req.query;

    const filter = {
      date: { $gte: new Date() },
    };

    // Search by name
    if (name) {
      filter.name = { $regex: name, $options: "i" };
    }

    // Search by venue
    if (venue) {
      filter.venue = { $regex: venue, $options: "i" };
    }

    // Search by category
    if (category) {
      filter.category = { $regex: category, $options: "i" };
    }

    // Search by date range
    if (startDate || endDate) {
      if (
        (startDate && Number.isNaN(Date.parse(startDate))) ||
        (endDate && Number.isNaN(Date.parse(endDate)))
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid date range",
        });
      }

      if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
        return res.status(400).json({
          success: false,
          message: "Start date cannot be after end date",
        });
      }

      if (startDate) {
        filter.date.$gte = new Date(startDate);
      }

      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    // Search by price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      const min = minPrice === undefined ? 0 : Number(minPrice);
      const max = maxPrice === undefined ? Infinity : Number(maxPrice);

      if (
        !Number.isFinite(min) ||
        min < 0 ||
        (maxPrice !== undefined && (!Number.isFinite(max) || max < 0)) ||
        min > max
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid price range",
        });
      }

      filter.price = { $gte: min };

      if (maxPrice !== undefined) {
        filter.price.$lte = max;
      }
    }

    const events = await Event.find(filter).sort({ date: 1 });

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/events/:id
// Admin only

export const updateEvent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "venue",
      "category",
      "date",
      "price",
      "totalSeats",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.date !== undefined) {
      const eventDate = new Date(updates.date);

      if (Number.isNaN(eventDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid event date",
        });
      }

      updates.date = eventDate;
    }

    if (Object.keys(updates).length === 0 && !req.file) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    // Update total seats and maintain booked seats
if (updates.totalSeats !== undefined) {
  const bookedSeats = event.totalSeats - event.availableSeats;

  if (updates.totalSeats < bookedSeats) {
    return res.status(400).json({
      success: false,
      message: `Total seats cannot be less than already booked seats (${bookedSeats})`,
    });
  }

  event.availableSeats = updates.totalSeats - bookedSeats;
}


    // Update normal event fields
    Object.assign(event, updates);

    // Upload new image if provided
    if (req.file) {
      const newImage = await uploadToCloudinary(req.file.buffer);

      // Delete previous image from Cloudinary
      if (event.image?.public_id) {
        await cloudinary.uploader.destroy(event.image.public_id);
      }

      event.image = newImage;
    }

    await event.save();

    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      event,
    });
  } catch (error) {
    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

// DELETE /api/events/:id
// Admin only
export const deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const event = await Event.findByIdAndDelete(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
