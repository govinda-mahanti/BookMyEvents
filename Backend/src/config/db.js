
import mongoose from "mongoose";

let connectionPromise;

const connectDB = async () => {
  try {
    // Check environment variable
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from environment variables");
    }

    // Reuse existing connection
    if (mongoose.connection.readyState === 1) {
      console.log("MongoDB already connected");
      return mongoose.connection;
    }

    // Reuse ongoing connection attempt
    if (!connectionPromise) {
      console.log("Connecting to MongoDB...");

      connectionPromise = mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
        bufferCommands: false,
      });
    }

    await connectionPromise;

    console.log("MongoDB Connected Successfully");

    return mongoose.connection;
  } catch (error) {
    connectionPromise = null;

    console.error("MongoDB Connection Failed:", error.message);

    throw error;
  }
};

export default connectDB;
