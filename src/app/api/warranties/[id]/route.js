import { handler, ok, ApiError } from "@/lib/api";
import { requireApiUser, ownerFilter } from "@/lib/permissions";
import { Warranty } from "@/models";
import { decorateWarranty } from "@/services/warrantyService";

export const GET = handler(async (req, ctx) => {
  const user = await requireApiUser();
  const { id } = await ctx.params;
  const w = await Warranty.findOne(ownerFilter(user, { _id: id })).populate("productId").lean();
  if (!w) throw new ApiError(404, "Warranty not found.");
  return ok(decorateWarranty(w));
});
