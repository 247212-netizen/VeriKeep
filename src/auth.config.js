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
      // Only check that someone is signed in here. Roles and account status are
      // re-checked against the database by every page and API route, so a
      // stale role in the token can never grant access or cause redirect loops.
      return !!user;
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
