import { handler, ok, readJson } from "@/lib/api";
import { requireApiUser } from "@/lib/permissions";
import { claimReviewSchema } from "@/validations/claim";
import { reviewClaim } from "@/services/claimService";

export const PATCH = handler(async (req, ctx) => {
  const admin = await requireApiUser(["admin"]);
  const { id } = await ctx.params;
  const data = claimReviewSchema.parse(await readJson(req));
  const result = await reviewClaim(admin, id, data);
  return ok({ status: result.claim.status, serviceRequestId: result.serviceRequest?._id ?? null });
});
