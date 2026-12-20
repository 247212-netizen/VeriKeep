import { handler, ok } from "@/lib/api";
import { requireApiUser } from "@/lib/permissions";
import { User } from "@/models";
import { escapeRegex } from "@/lib/utils";

export const GET = handler(async (req) => {
  await requireApiUser(["admin"]);
  const q = req.nextUrl.searchParams.get("q");
  const role = req.nextUrl.searchParams.get("role");
  const filter = {};
  if (role) filter.role = role;
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: rx }, { email: rx }];
  }
  return ok(await User.find(filter).sort({ createdAt: -1 }).limit(200).lean());
});
