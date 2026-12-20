import { handler, ok, readJson, ApiError } from "@/lib/api";
import { requireApiUser } from "@/lib/permissions";
import { adminUserUpdateSchema } from "@/validations/auth";
import { User, AuditLog } from "@/models";

export const PATCH = handler(async (req, ctx) => {
  const admin = await requireApiUser(["admin"]);
  const { id } = await ctx.params;
  if (id === admin.id) throw new ApiError(422, "You cannot change your own role or status.");
  const data = adminUserUpdateSchema.parse(await readJson(req));
  const user = await User.findByIdAndUpdate(id, data, { new: true });
  if (!user) throw new ApiError(404, "User not found.");
  await AuditLog.create({ actorId: admin.id, action: "user.update", entity: "User", entityId: user._id, details: data });
  return ok(user);
});
