import mongoose from "mongoose";
import { ENV } from "./_core/env";

let isConnected = false;

export async function connectMongoDB() {
  if (isConnected) {
    console.log("[MongoDB] Already connected");
    return;
  }

  try {
    const mongoUrl = process.env.MONGODB_URL || "mongodb://localhost:27017/customer_support";

    await mongoose.connect(mongoUrl, {
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 5000,
    });

    isConnected = true;
    console.log("[MongoDB] Connected successfully");
  } catch (error) {
    console.warn(
      "[MongoDB] Connection failed (development mode - continuing without DB):",
      error instanceof Error ? error.message : error
    );
    console.warn(
      "[MongoDB] To use MongoDB, set MONGODB_URL environment variable or start MongoDB locally"
    );
    // In development, we allow the app to run without MongoDB
    if (process.env.NODE_ENV === "production") {
      throw error;
    }
  }
}

export async function disconnectMongoDB() {
  if (!isConnected) return;

  try {
    await mongoose.disconnect();
    isConnected = false;
    console.log("[MongoDB] Disconnected");
  } catch (error) {
    console.error("[MongoDB] Disconnection failed:", error);
    throw error;
  }
}

export function getMongooseConnection() {
  return mongoose;
}

export function isMongoDBConnected() {
  return isConnected;
}

