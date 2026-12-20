"use server";
import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export async function loginAction(prev, formData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const callbackUrl = String(formData.get("callbackUrl") || "");
  if (!email || !password) return { error: "Enter your email and password." };

  let destination = "/dashboard";
  try {
    await signIn("credentials", { email, password, redirect: false });
    await connectDB();
    const user = await User.findOne({ email }).select("role").lean();
    if (user?.role === "admin") destination = "/admin";
    if (user?.role === "staff") destination = "/admin/services";
    // Only allow same-site relative callback URLs.
    if (callbackUrl.startsWith("/") && !callbackUrl.startsWith("//")) {
      const allowed =
        user?.role === "admin" || (callbackUrl.startsWith("/dashboard") && user?.role === "customer") ||
        (user?.role === "staff" && callbackUrl.startsWith("/admin/services"));
      if (allowed) destination = callbackUrl;
    }
  } catch (err) {
    if (err instanceof AuthError) {
      if (err.code === "rate_limited") return { error: "Too many attempts. Please wait 15 minutes and try again." };
      return { error: "Incorrect email or password." };
    }
    throw err;
  }
  return { ok: true, destination };
}
