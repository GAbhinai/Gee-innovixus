import { NextResponse } from "next/server";
import connectDB, { tryConnectDB } from "@/lib/mongodb.js";
import { localStore, sortAndPaginate } from "@/lib/local-store.js";
import Testimonial from "@/models/Testimonial.js";
import { testimonialValidation, validateData } from "@/lib/validations.js";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth.js";

// GET /api/testimonials - Get approved testimonials
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 12;
    const featured = searchParams.get("featured");
    const rating = searchParams.get("rating");
    const projectCategory = searchParams.get("projectCategory");
    const sort = searchParams.get("sort") || "createdAt";
    const order = searchParams.get("order") || "desc";

    const dbConnected = await tryConnectDB();
    if (!dbConnected) {
      const filtered = localStore.testimonials.filter((item) => {
        if (!item.isApproved || !item.isPublic) return false;
        if (featured === "true" && !item.isFeatured) return false;
        if (rating && item.rating !== parseInt(rating, 10)) return false;
        if (projectCategory && item.projectCategory !== projectCategory) return false;
        return true;
      });
      const result = sortAndPaginate(filtered, {
        sortBy: sort,
        sortOrder: order,
        page,
        limit,
      });
      return NextResponse.json({
        success: true,
        data: result.items,
        testimonials: result.items,
        sample: true,
        pagination: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
          hasNextPage: result.hasNextPage,
          hasPrevPage: result.hasPrevPage,
        },
      });
    }

    // Build query
    const query = {
      isApproved: true,
      isPublic: true,
    };

    if (featured === "true") {
      query.isFeatured = true;
    }

    if (rating) {
      query.rating = parseInt(rating);
    }

    if (projectCategory) {
      query.projectCategory = projectCategory;
    }

    // Build sort object
    const sortObj = {};
    sortObj[sort] = order === "desc" ? -1 : 1;

    // Calculate skip
    const skip = (page - 1) * limit;

    // Execute query
    const [testimonials, total] = await Promise.all([
      Testimonial.find(query).sort(sortObj).skip(skip).limit(limit).lean(),
      Testimonial.countDocuments(query),
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return NextResponse.json({
      success: true,
      data: testimonials,
      testimonials,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage,
        hasPrevPage,
      },
    });
  } catch (error) {
    console.error("Error fetching testimonials:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch testimonials" },
      { status: 500 }
    );
  }
}

// POST /api/testimonials - Submit testimonial
export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();

    // Validate data
    const validation = validateData(body, testimonialValidation.create);
    if (!validation.isValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: validation.errors,
        },
        { status: 400 }
      );
    }

    // Add metadata
    const testimonialData = {
      ...validation.data,
      metadata: {
        ipAddress:
          request.headers.get("x-forwarded-for") ||
          request.headers.get("x-real-ip") ||
          "unknown",
        userAgent: request.headers.get("user-agent") || "unknown",
        source: "website",
      },
    };

    const testimonial = new Testimonial(testimonialData);
    await testimonial.save();

    // TODO: Send email notification to admin for approval

    return NextResponse.json(
      {
        success: true,
        message:
          "Thank you for your testimonial! It will be reviewed and published soon.",
        data: {
          id: testimonial._id,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error submitting testimonial:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to submit testimonial. Please try again.",
      },
      { status: 500 }
    );
  }
}

