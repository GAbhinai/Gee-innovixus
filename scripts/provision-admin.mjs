import { existsSync } from "node:fs";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../src/models/User.js";

if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
const email = ADMIN_EMAIL?.trim().toLowerCase();
const args = process.argv.slice(2);
const updating = args.includes("--update-admin") || args.includes("--replace-admin");
if (args.length > 1 || (args.length && !updating)) {
  console.error("Usage: node scripts/provision-admin.mjs [--update-admin]");
  process.exit(1);
}

if (!MONGODB_URI || !email || !ADMIN_PASSWORD) {
  console.error(
    "Provisioning requires MONGODB_URI, ADMIN_EMAIL, and ADMIN_PASSWORD."
  );
  process.exit(1);
}

if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/.test(email)) {
  console.error("ADMIN_EMAIL must be a valid email address.");
  process.exit(1);
}

if (ADMIN_PASSWORD.length < 12 || Buffer.byteLength(ADMIN_PASSWORD) > 72) {
  console.error("Use at least 12 characters and at most 72 UTF-8 bytes.");
  process.exit(1);
}

let phase = "connecting to MongoDB";
try {
  await mongoose.connect(MONGODB_URI, { autoIndex: false, serverSelectionTimeoutMS: 8000 });
  const admins = await User.find({ role: "admin" }).limit(2);
  if (admins.length > 1) throw Object.assign(new Error(), { code: "MULTIPLE_ADMINS" });
  const admin = admins[0];
  if (admin && !updating) throw Object.assign(new Error(), { code: "ADMIN_EXISTS" });
  if (!admin && updating) throw Object.assign(new Error(), { code: "NO_ADMIN" });
  if (await User.exists({ email, role: { $ne: "admin" } })) {
    throw Object.assign(new Error(), { code: "EMAIL_IN_USE" });
  }
  phase = "initializing user indexes";
  await User.createIndexes();
  phase = "saving administrator credentials";
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  if (admin) {
    const result = await User.updateOne(
      { _id: admin._id, role: "admin" },
      { $set: { email, passwordHash }, $inc: { loginVersion: 1 } },
      { runValidators: true }
    );
    if (!result.matchedCount) throw Object.assign(new Error(), { code: "NO_ADMIN" });
    console.log("Administrator credentials updated. Sign in again.");
  } else {
    await User.create({ name: email.split("@")[0], email, passwordHash, role: "admin", isActive: true });
    console.log("Administrator account provisioned.");
  }
} catch (error) {
  const safeMessages = {
    NO_ADMIN: "No administrator found. Run npm run provision:admin first.",
    MULTIPLE_ADMINS: "Multiple administrator accounts already exist; resolve them manually.",
    ADMIN_EXISTS: "An administrator already exists; provisioning will not reset its password.",
    EMAIL_IN_USE: "ADMIN_EMAIL is already assigned to another account.",
  };
  if (safeMessages[error.code]) {
    console.error(safeMessages[error.code]);
  } else {
    const safeCategory =
      error?.name === "MongoServerSelectionError"
        ? "MongoDB server was unreachable (check the URI format, Atlas IP access list, and network access)."
        : error?.name === "MongoServerError" && error?.code === 18
          ? "MongoDB authentication failed (check the database username, password, and authentication database)."
          : error?.code === 11000
            ? "A unique index rejected a duplicate record; check for an existing user or conflicting admin data."
            : error?.name === "ValidationError"
              ? "A database model validation failed; check the configured admin email and User schema requirements."
              : `Unexpected ${error?.name || "error"}${typeof error?.code === "number" ? ` (code ${error.code})` : ""}.`;
    console.error(`Provisioning failed while ${phase}. ${safeCategory}`);
  }
  process.exitCode = 1;
} finally {
  try {
    await mongoose.disconnect();
  } catch {
    console.error("MongoDB connection cleanup failed.");
    process.exitCode = 1;
  }
}
