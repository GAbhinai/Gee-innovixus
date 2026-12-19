import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Inquiry from "@/models/Inquiry";

export async function GET(request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") return Response.json({}, { status: 401 });
  const params = new URL(request.url).searchParams;
  const page = Math.max(1, parseInt(params.get("page"), 10) || 1);
  const query = {};
  for (const key of ["status", "priority", "type"]) {
    if (params.get(key)) query[key === "type" ? "inquiryType" : key] = params.get(key);
  }
  const text = params.get("search")?.trim().slice(0, 100);
  if (text) {
    const match = new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    query.$or = ["name", "email", "subject", "message"].map(key => ({ [key]: match }));
  }
  const field = params.get("sortBy");
  const sort = ["status", "priority", "name"].includes(field) ? field : "createdAt";
  const order = params.get("sortOrder") === "asc" ? 1 : -1;
  await connectDB();
  const [rows, totalInquiries] = await Promise.all([
    Inquiry.find(query).select("name email company subject message inquiryType priority status budget createdAt")
      .sort({ [sort]: order, _id: order }).skip((page - 1) * 10).limit(10).lean(),
    Inquiry.countDocuments(query),
  ]);
  const inquiries = rows.map(({ name, email, company, inquiryType, ...rest }) => ({
    ...rest, sender: { name, email, company }, type: inquiryType,
  }));
  return Response.json({ inquiries, totalInquiries }, { headers: { "Cache-Control": "no-store" } });
}
