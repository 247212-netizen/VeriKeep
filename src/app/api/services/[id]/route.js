import { handler, ok, readJson } from "@/lib/api";
import { requireApiUser } from "@/lib/permissions";
import { serviceUpdateSchema } from "@/validations/service";
import { updateServiceRequest } from "@/services/serviceRequestService";

export const PATCH = handler(async (req, ctx) => {
  const user = await requireApiUser();
  const { id } = await ctx.params;
  const data = serviceUpdateSchema.parse(await readJson(req));
  const r = await updateServiceRequest(user, id, data);
  return ok({ id: r._id, status: r.status });
});
