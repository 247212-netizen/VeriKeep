import { handler, ok, readJson, ApiError } from "@/lib/api";
import { requireApiUser } from "@/lib/permissions";
import { profileSchema } from "@/validations/auth";
import { User } from "@/models";

export const GET = handler(async () => {
  const me = await requireApiUser();
  const user = await User.findById(me.id).lean();
  if (!user) throw new ApiError(404, "User not found.");
  return ok(user);
});

export const PATCH = handler(async (req) => {
  const me = await requireApiUser();
  const data = profileSchema.parse(await readJson(req));
  const user = await User.findByIdAndUpdate(
    me.id,
    {
      name: data.name,
      phone: data.phone || undefined,
      address: data.address || undefined,
      "preferences.reminderDays": data.reminderDays,
      ...(data.emailNotifications !== undefined ? { "preferences.emailNotifications": data.emailNotifications } : {}),
    },
    { new: true }
  ).lean();
  return ok(user);
});
