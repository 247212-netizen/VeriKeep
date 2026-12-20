import { handler, ok, ApiError } from "@/lib/api";
import { requireApiUser } from "@/lib/permissions";
import { Notification } from "@/models";

export const PATCH = handler(async (req, ctx) => {
  const user = await requireApiUser();
  const { id } = await ctx.params;
  const n = await Notification.findOneAndUpdate({ _id: id, ownerId: user.id }, { isRead: true }, { new: true });
  if (!n) throw new ApiError(404, "Notification not found.");
  return ok(n);
});

export const DELETE = handler(async (req, ctx) => {
  const user = await requireApiUser();
  const { id } = await ctx.params;
  await Notification.deleteOne({ _id: id, ownerId: user.id });
  return ok({ deleted: true });
});
