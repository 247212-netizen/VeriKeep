import { handler, ok, readJson, ApiError } from "@/lib/api";
import { requireApiUser, ownerFilter } from "@/lib/permissions";
import { claimSchema } from "@/validations/claim";
import { checkRateLimit } from "@/lib/rateLimit";
import { Claim } from "@/models";
import { submitClaim } from "@/services/claimService";
import { CLAIM_STATUSES } from "@/lib/constants";

export const GET = handler(async (req) => {
  const user = await requireApiUser(["customer", "admin"]);
  const sp = req.nextUrl.searchParams;
  const filter = ownerFilter(user);
  const status = sp.get("status");
  if (status && CLAIM_STATUSES.includes(status)) filter.status = status;
  const from = sp.get("from");
  const to = sp.get("to");
  if (from || to) {
    filter.submittedAt = {};
    if (from) filter.submittedAt.$gte = new Date(from);
    if (to) filter.submittedAt.$lte = new Date(`${to}T23:59:59`);
  }
  const claims = await Claim.find(filter)
    .select(user.role === "admin" ? {} : { adminNotes: 0 })
    .populate("productId", "productName brand model serialNumber")
    .populate(user.role === "admin" ? { path: "ownerId", select: "name email" } : [])
    .sort({ submittedAt: -1 })
    .limit(200)
    .lean();
  return ok(claims);
});

export const POST = handler(async (req) => {
  const user = await requireApiUser(["customer"]);
  if (!checkRateLimit(`claim:${user.id}`, 10, 60 * 60 * 1000))
    throw new ApiError(429, "Too many claims submitted. Please try again later.");
  const data = claimSchema.parse(await readJson(req));
  const claim = await submitClaim(user, data);
  return ok(claim, 201);
});
