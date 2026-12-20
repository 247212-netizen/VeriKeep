import { handler, ok, ApiError } from "@/lib/api";
import { generateAllReminders } from "@/services/notificationService";

/** Daily job (see vercel.json). Protected by CRON_SECRET. */
export const GET = handler(async (req) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) throw new ApiError(401, "Unauthorized");
  const created = await generateAllReminders();
  return ok({ created });
});
