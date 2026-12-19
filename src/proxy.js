import { withAuth } from "next-auth/middleware";

export default withAuth(
  function proxy(req) {
    // Add any additional middleware logic here
  },
  {
    pages: { signIn: "/auth/signin" },
    callbacks: {
      authorized: ({ token, req }) => {
        // Check if user is trying to access admin routes
        if (req.nextUrl.pathname.startsWith("/admin")) {
          return token?.role === "admin";
        }
        return true;
      },
    },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
