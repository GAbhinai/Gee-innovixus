import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const defaults = {
  general: {
    siteName: "GEE INNOVIXUS",
    siteDescription:
      "Leading academic project consultancy and research publication services",
    siteUrl: "https://geeinnovixus.com",
    contactEmail: "contact@geeinnovixus.com",
    supportEmail: "support@geeinnovixus.com",
    timezone: "UTC",
    language: "en",
    currency: "USD",
  },
  email: {
    smtpHost: "",
    smtpPort: 587,
    smtpUser: "",
    smtpPassword: "",
    fromEmail: "noreply@geeinnovixus.com",
    fromName: "GEE INNOVIXUS",
    enableNotifications: true,
  },
  security: {
    enableRegistration: true,
    requireEmailVerification: true,
    enableTwoFactor: false,
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    passwordMinLength: 8,
  },
  storage: {
    maxFileSize: 10,
    allowedFileTypes: "jpg,jpeg,png,gif,pdf,doc,docx,xlsx,xls",
    enableCloudStorage: true,
    storageProvider: "tigris",
  },
  notifications: {
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    adminNotifications: true,
    userNotifications: true,
  },
  appearance: {
    theme: "light",
    primaryColor: "#3b82f6",
    secondaryColor: "#8b5cf6",
    logoUrl: "",
    faviconUrl: "",
  },
};

export async function GET(req) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = await connectDB();
    const record = await db.connection.collection("settings").findOne({ _id: "site" });
    const settings = record?.values ?? defaults;
    return NextResponse.json({ settings }, { status: 200 });
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json(
      { message: "Error fetching settings", error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(req) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { settings: newSettings } = body;

    // Validate settings structure
    if (!newSettings || typeof newSettings !== "object") {
      return NextResponse.json(
        { message: "Invalid settings format" },
        { status: 400 }
      );
    }

    const db = await connectDB();
    const collection = db.connection.collection("settings");
    const changes = {};
    for (const [section, keys] of Object.entries(defaults)) {
      for (const [key, fallback] of Object.entries(keys)) {
        const value = newSettings[section]?.[key];
        if (key === "smtpPassword") continue;
        if (typeof value === typeof fallback) changes["values." + section + "." + key] = value;
      }
    }
    await collection.updateOne({ _id: "site" }, { $setOnInsert: { values: defaults } }, { upsert: true });
    const saved = await collection.findOneAndUpdate({ _id: "site" }, { $set: changes }, { returnDocument: "after" });
    const settings = saved.values;
    return NextResponse.json(
      { message: "Settings updated successfully", settings },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json(
      { message: "Error updating settings", error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = await connectDB();
    await db.connection.collection("settings").deleteOne({ _id: "site" });
    const settings = defaults;
    return NextResponse.json(
      { message: "Settings reset to defaults", settings },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error resetting settings:", error);
    return NextResponse.json(
      { message: "Error resetting settings", error: error.message },
      { status: 500 }
    );
  }
}
