import { handler, ok, readJson, ApiError } from "@/lib/api";
import { requireApiUser } from "@/lib/permissions";
import { extendWarrantySchema } from "@/validations/product";
import { Warranty, AuditLog } from "@/models";
import { extendWarranty } from "@/services/warrantyService";
import { notify } from "@/services/notificationService";

export const POST = handler(async (req, ctx) => {
  const admin = await requireApiUser(["admin"]);
  const { id } = await ctx.params;
  const data = extendWarrantySchema.parse(await readJson(req));
  const base = await Warranty.findById(id);
  if (!base) throw new ApiError(404, "Warranty not found.");
  const ext = await extendWarranty(base.productId, data);
  await notify(ext.ownerId, {
    title: "Extended warranty added",
    message: `An extended warranty of ${data.months} months (${ext.warrantyCode}) was added to your product.`,
    type: "warranty",
    relatedRecordId: ext._id,
    link: `/dashboard/warranties/${ext._id}`,
  });
  await AuditLog.create({ actorId: admin.id, action: "warranty.extend", entity: "Warranty", entityId: ext._id, details: data });
  return ok(ext, 201);
});
