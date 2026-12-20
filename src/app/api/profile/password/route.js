import bcrypt from "bcryptjs";
import { handler, ok, readJson, ApiError } from "@/lib/api";
import { requireApiUser } from "@/lib/permissions";
import { passwordChangeSchema } from "@/validations/auth";
import { User } from "@/models";

export const POST = handler(async (req) => {
  const me = await requireApiUser();
  const data = passwordChangeSchema.parse(await readJson(req));
  const user = await User.findById(me.id).select("+passwordHash");
  if (!user || !(await bcrypt.compare(data.currentPassword, user.passwordHash)))
    throw new ApiError(422, "Current password is incorrect.", { currentPassword: ["Current password is incorrect"] });
  user.passwordHash = await bcrypt.hash(data.newPassword, 12);
  await user.save();
  return ok({ changed: true });
});
