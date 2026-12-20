/**
 * Edge-safe Auth.js configuration shared by `auth.js` (full config with the
 * Credentials provider and database access) and `proxy.js` (route protection).
 */
export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  trustHost: true,
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const user = auth?.user;
      const isDashboard = pathname.startsWith("/dashboard");
      const isAdmin = pathname.startsWith("/admin");
      if (!isDashboard && !isAdmin) return true;
      if (!user) return false; // redirects to /login?callbackUrl=...
      if (isAdmin) {
        if (user.role === "admin") return true;
        // Service staff may only open the service queue.
        if (user.role === "staff" && pathname.startsWith("/admin/services")) return true;
        return Response.redirect(new URL(user.role === "staff" ? "/admin/services" : "/dashboard", request.nextUrl));
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.name = user.name;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.name = token.name;
      }
      return session;
    },
  },
};
