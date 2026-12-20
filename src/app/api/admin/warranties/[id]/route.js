import { handler, ok, readJson, ApiError } from "@/lib/api";
import { requireApiUser } from "@/lib/permissions";
import { warrantyAdminSchema } from "@/validations/product";
import { Warranty, AuditLog } from "@/models";
import { differenceInCalendarMonths } from "date-fns";
import { notify } from "@/services/notificationService";

export const PATCH = handler(async (req, ctx) => {
  const admin = await requireApiUser(["admin"]);
  const { id } = await ctx.params;
  const data = warrantyAdminSchema.parse(await readJson(req));
  const w = await Warranty.findById(id).populate("productId", "productName");
  if (!w) throw new ApiError(404, "Warranty not found.");
  const before = w.verification;
  if (data.startDate) w.startDate = new Date(data.startDate);
  if (data.endDate) w.endDate = new Date(data.endDate);
  if (data.startDate || data.endDate) {
    if (w.endDate < w.startDate) throw new ApiError(422, "End date cannot be earlier than start date.");
    w.durationMonths = Math.max(0, differenceInCalendarMonths(w.endDate, w.startDate));
    w.reminderSentAt = undefined;
  }
  ["verification", "terms", "coverageNotes"].forEach((k) => data[k] !== undefined && (w[k] = data[k]));
  await w.save();
  if (data.verification && data.verification !== before) {
    await notify(w.ownerId, {
      title: data.verification === "verified" ? "Warranty verified" : "Warranty verification update",
      message: `The warranty for ${w.productId.productName} is now ${data.verification}.`,
      type: "warranty",
      relatedRecordId: w._id,
      link: `/dashboard/warranties/${w._id}`,
    });
  }
  await AuditLog.create({ actorId: admin.id, action: "warranty.update", entity: "Warranty", entityId: w._id, details: data });
  return ok(w);
});
