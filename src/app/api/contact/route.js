import { NextResponse } from "next/server";
import { tryConnectDB } from "@/lib/mongodb.js";
import Inquiry from "@/models/Inquiry.js";
import { contactValidation } from "@/lib/validations.js";
import { sendContactNotification, sendAutoReply } from "@/lib/email.js";

// POST /api/contact - Submit contact form
export async function POST(request) {
  try {
    const body = await request.json();

    // Validate data
    const validation = contactValidation.create.validate(body, {
      abortEarly: false,
      stripUnknown: true,
    });
    if (validation.error) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: validation.error.details.map((detail) => ({
            field: detail.path.join("."),
            message: detail.message,
          })),
        },
        { status: 400 }
      );
    }

    const inquiryData = {
      ...validation.value,
      subject: "Contact Form Inquiry",
      inquiryType: "general",
      ipAddress:
        request.headers.get("x-forwarded-for") ||
        request.headers.get("x-real-ip") ||
        "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
      source: "website",
    };

    const dbConnected = await tryConnectDB();
    let inquiryId;
    if (dbConnected) {
      const inquiry = new Inquiry(inquiryData);
      await inquiry.save();
      inquiryId = inquiry._id;
    }

    const mailEnabled = process.env.EMAIL_SERVER_USER && process.env.EMAIL_SERVER_PASSWORD;
    const { name, email, message } = inquiryData;
    const notification = mailEnabled && await sendContactNotification({ name, email, message });
    if (!dbConnected && !notification?.success) {
      return NextResponse.json(
        { success: false, message: "Unable to deliver your message. Please email info@geeinnovixus.com." },
        { status: 503 }
      );
    }
    if (mailEnabled) await sendAutoReply({ name, email, message });

    return NextResponse.json(
      {
        success: true,
        message:
          "Your inquiry has been submitted successfully. We will get back to you soon!",
        data: {
          id: inquiryId,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error submitting inquiry:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to submit inquiry. Please try again.",
      },
      { status: 500 }
    );
  }
}
