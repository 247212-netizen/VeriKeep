import { handler, ok, ApiError } from "@/lib/api";
import { getPublicWarranty } from "@/services/verifyService";

/** Public QR verification: returns only non-personal warranty facts. */
export const GET = handler(async (req, ctx) => {
  const { code } = await ctx.params;
  const data = await getPublicWarranty(code);
  if (!data) throw new ApiError(404, "No warranty found for this code.");
  return ok(data);
});
