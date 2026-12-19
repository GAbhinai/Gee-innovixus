import { NextResponse } from "next/server";
import connectDB, { tryConnectDB } from "@/lib/mongodb.js";
import { localStore, sortAndPaginate } from "@/lib/local-store.js";
import Service from "@/models/Service.js";
import { serviceValidation } from "@/lib/validations.js";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth.js";

const MAX_LIMIT = 100;
const SORT_FIELDS = new Set(["createdAt", "name", "orderCount", "rating.average"]);

function safeInteger(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET /api/services - Get all services
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = safeInteger(searchParams.get("page"), 1);
    const limit = Math.min(safeInteger(searchParams.get("limit"), 12), MAX_LIMIT);
    const category = searchParams.get("category");
    const subcategory = searchParams.get("subcategory");
    const popular = searchParams.get("popular");
    const search = searchParams.get("search");
    const requestedSort = searchParams.get("sortBy") || "createdAt";
    const sortBy = SORT_FIELDS.has(requestedSort) ? requestedSort : "createdAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";

    const dbConnected = await tryConnectDB();
    if (!dbConnected) {
      const filtered = localStore.services.filter((service) => {
        if (!service.isActive) return false;
        if (category && service.category !== category) return false;
        if (subcategory && service.subcategory !== subcategory) return false;
        if (popular === "true" && !service.isPopular) return false;
        if (search) {
          const term = search.trim().toLowerCase();
          const haystack = [
            service.name,
            service.description,
            service.shortDescription,
            ...(service.tags || []),
          ]
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(term)) return false;
        }
        return true;
      });
      const result = sortAndPaginate(filtered, { sortBy, sortOrder, page, limit });
      return NextResponse.json(
        {
          services: result.items,
          totalServices: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
          hasNextPage: result.hasNextPage,
          hasPrevPage: result.hasPrevPage,
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    // Check if this is an admin request
    const session = await getServerSession(authOptions);
    const isAdmin = session && session.user.role === "admin";

    // Build query - admin can see all services, others only active
    const query = isAdmin ? {} : { isActive: true };
    if (isAdmin) {
      const status = searchParams.get("status");
      if (status === "active" || status === "inactive") query.isActive = status === "active";
      if (status === "popular") query.isPopular = true;
    }

    if (category) {
      query.category = category;
    }

    if (subcategory) {
      query.subcategory = subcategory;
    }

    if (popular === "true") {
      query.isPopular = true;
    }

    if (search) {
      const matcher = new RegExp(escapeRegex(search.trim()), "i");
      query.$or = [
        { name: matcher },
        { description: matcher },
        { shortDescription: matcher },
        { tags: { $in: [matcher] } },
      ];
    }

    // Build sort object
    const sortObj = {};
    sortObj[sortBy] = sortOrder === "asc" ? 1 : -1;

    // Calculate skip
    const skip = (page - 1) * limit;

    // Execute query
    const [services, total] = await Promise.all([
      Service.find(query).sort(sortObj).skip(skip).limit(limit).lean(),
      Service.countDocuments(query),
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return NextResponse.json(
      {
        services,
        totalServices: total,
        page,
        limit,
        totalPages,
        hasNextPage,
        hasPrevPage,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Error fetching services:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch services" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

// POST /api/services - Create new service (Admin only)
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await request.json();

    // Validate data
    const validation = serviceValidation.create.validate(body, {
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

    const service = new Service(validation.value);
    await service.save();

    return NextResponse.json(
      {
        success: true,
        message: "Service created successfully",
        data: service,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating service:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create service" },
      { status: 500 }
    );
  }
}
