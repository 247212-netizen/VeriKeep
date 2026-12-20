import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

// Optimistic route protection. Every page and API route still checks the
// session and role on the server, so this is a convenience, not the only guard.
const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
