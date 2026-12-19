import mongoose from "mongoose";

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null, failedUntil: 0 };
}

const FAILURE_COOLDOWN_MS = 15000;

async function connectDB() {
  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    throw new Error(
      "Please define the MONGODB_URI environment variable inside .env.local"
    );
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (cached.failedUntil && Date.now() < cached.failedUntil) {
    throw new Error("MongoDB is temporarily unreachable.");
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 10000,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongooseInstance) => {
      cached.failedUntil = 0;
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    cached.failedUntil = Date.now() + FAILURE_COOLDOWN_MS;
    throw e;
  }

  return cached.conn;
}

/**
 * Attempts to connect to MongoDB without throwing when unconfigured or offline.
 * Returns true if connected, false otherwise.
 */
export async function tryConnectDB() {
  if (!process.env.MONGODB_URI) {
    return false;
  }
  try {
    await connectDB();
    return true;
  } catch {
    return false;
  }
}

export default connectDB;
