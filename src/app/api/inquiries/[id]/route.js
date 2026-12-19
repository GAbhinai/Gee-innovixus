import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Inquiry from "@/models/Inquiry";

export async function PUT(request, { params }) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") return Response.json({}, { status: 401 });
  const { id } = await params;
  const body = await request.json().catch(() => null);
  if (!/^[a-f0-9]{24}$/i.test(id) || !Inquiry.schema.path("status").enumValues.includes(body?.status)) {
    return Response.json({ message: "Invalid inquiry or status" }, { status: 400 });
  }
  await connectDB();
  const result = await Inquiry.updateOne({ _id: id }, { $set: { status: body.status } }, { runValidators: true });
  return Response.json({ updated: !!result.matchedCount }, { status: result.matchedCount ? 200 : 404 });
}
