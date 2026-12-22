import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ApiError } from "./api";
import { connectDB } from "./mongodb";
import User from "@/models/User";

/**
 * Resolve the signed-in user from the session, then re-check the account in
 * the database. The session token alone is not trusted for authorization:
 * a deactivated account loses access immediately, and a role change takes
 * effect on the next request instead of when the token expires.
 * Returns null when there is no session or the account is gone/disabled.
 */
async function currentUser() {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  await connectDB();
  const doc = await User.findById(id).select("name email role isActive preferences").lean();
  if (!doc || !doc.isActive) return null;
  return {
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    role: doc.role,
    reminderDays: doc.preferences?.reminderDays,
  };
}

/** API: require a signed-in, active user, optionally restricted to roles. */
export async function requireApiUser(roles) {
  const user = await currentUser();
  if (!user) throw new ApiError(401, "Please sign in to continue.");
  if (roles && !roles.includes(user.role)) throw new ApiError(403, "You do not have permission to do that.");
  return user;
}

/** Pages: redirect when there is no active session or the role is not allowed. */
export async function requirePageUser(roles) {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (roles && !roles.includes(user.role)) {
    redirect(user.role === "customer" ? "/dashboard" : user.role === "staff" ? "/admin/services" : "/admin");
  }
  return user;
}

export const isAdmin = (user) => user?.role === "admin";
export const isStaff = (user) => user?.role === "staff";

/**
 * Build a query filter that limits records to the ones a user may see.
 * Customers only ever see records they own.
 */
export function ownerFilter(user, extra = {}) {
  if (user.role === "admin") return { ...extra };
  return { ...extra, ownerId: user.id };
}
