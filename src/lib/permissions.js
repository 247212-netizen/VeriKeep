import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ApiError } from "./api";

/** API: require a signed-in user, optionally restricted to roles. */
export async function requireApiUser(roles) {
  const session = await auth();
  const user = session?.user;
  if (!user?.id) throw new ApiError(401, "Please sign in to continue.");
  if (roles && !roles.includes(user.role)) throw new ApiError(403, "You do not have permission to do that.");
  return user;
}

/** Pages: redirect when there is no session or the role is not allowed. */
export async function requirePageUser(roles) {
  const session = await auth();
  const user = session?.user;
  if (!user?.id) redirect("/login");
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
