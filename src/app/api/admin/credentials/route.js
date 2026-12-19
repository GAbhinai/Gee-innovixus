import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import { changeCredentials } from "@/lib/admin-credentials";

export async function PATCH(request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ message: "Invalid request origin." }, { status: 403 });
  }
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || session.user.role !== "admin") {
      return Response.json({ message: "Sign in as an administrator." }, { status: 401 });
    }
    const body = await request.json().catch(() => null);
    await connectDB();
    const [status, message] = await changeCredentials(session.user.id, body);
    return Response.json({ message }, { status });
  } catch {
    return Response.json({ message: "Unable to update login details." }, { status: 500 });
  }
}
