import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { handler, ok, readJson, ApiError } from "@/lib/api";
import { registerSchema } from "@/validations/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { User } from "@/models";
import { notify } from "@/services/notificationService";

export const POST = handler(async (req) => {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (!checkRateLimit(`register:${ip}`, 10, 60 * 60 * 1000))
    throw new ApiError(429, "Too many sign-up attempts. Please try again later.");

  const data = registerSchema.parse(await readJson(req));
  if (await User.exists({ email: data.email }))
    throw new ApiError(409, "An account with this email already exists.", { email: ["Email already registered"] });

  const user = await User.create({
    name: data.name,
    email: data.email,
    phone: data.phone || undefined,
    passwordHash: await bcrypt.hash(data.password, 12),
    role: "customer", // public sign-up can never create admins
  });
  await notify(user._id, {
    title: "Welcome to VeriKeep",
    message: "Register your first product to create a digital warranty card.",
    type: "system",
    link: "/dashboard/products/new",
  });
  return ok({ id: user._id, email: user.email }, 201);
});
