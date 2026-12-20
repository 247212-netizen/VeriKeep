import { handler, ok } from "@/lib/api";
import { requireApiUser } from "@/lib/permissions";
import { adminOverview } from "@/services/statsService";

export const GET = handler(async () => {
  await requireApiUser(["admin"]);
  return ok(await adminOverview());
});
