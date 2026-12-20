import { handler, ok, readJson } from "@/lib/api";
import { requireApiUser } from "@/lib/permissions";
import { claimReplySchema } from "@/validations/claim";
import { replyToClaim } from "@/services/claimService";

export const POST = handler(async (req, ctx) => {
  const user = await requireApiUser(["customer"]);
  const { id } = await ctx.params;
  const data = claimReplySchema.parse(await readJson(req));
  const claim = await replyToClaim(user, id, data);
  return ok({ id: claim._id, status: claim.status });
});
