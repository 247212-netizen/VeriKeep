import { handler, ok, ApiError } from "@/lib/api";
import { requireApiUser, ownerFilter } from "@/lib/permissions";
import { Claim } from "@/models";

export const GET = handler(async (req, ctx) => {
  const user = await requireApiUser(["customer", "admin"]);
  const { id } = await ctx.params;
  const claim = await Claim.findOne(ownerFilter(user, { _id: id }))
    .select(user.role === "admin" ? {} : { adminNotes: 0 })
    .populate("productId", "productName brand model serialNumber")
    .lean();
  if (!claim) throw new ApiError(404, "Claim not found.");
  return ok(claim);
});
