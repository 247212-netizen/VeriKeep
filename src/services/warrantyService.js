import { addMonths, endOfDay } from "date-fns";
import { Warranty } from "@/models";
import { computeWarrantyStatus, daysRemaining, warrantyProgress, checkClaimEligibility } from "@/lib/warrantyStatus";

export { computeWarrantyStatus, daysRemaining, warrantyProgress, checkClaimEligibility };
import { makeCode } from "./codes";

async function uniqueWarrantyCode() {
  for (let i = 0; i < 5; i++) {
    const code = makeCode("WW");
    if (!(await Warranty.exists({ warrantyCode: code }))) return code;
  }
  throw new Error("Could not generate a unique warranty code");
}

export async function createWarrantyForProduct(product, { months = 12, provider, coverageNotes, terms, type = "standard", startDate } = {}) {
  const start = startDate ? new Date(startDate) : new Date(product.purchaseDate);
  const end = addMonths(start, months);
  return Warranty.create({
    ownerId: product.ownerId,
    productId: product._id,
    warrantyCode: await uniqueWarrantyCode(),
    type,
    startDate: start,
    endDate: end,
    durationMonths: months,
    provider: provider || product.brand,
    // An attached invoice counts as proof of purchase; otherwise staff must verify.
    verification: product.invoiceUrl ? "verified" : "pending",
    terms:
      terms ||
      "Covers manufacturing defects and hardware failures under normal use. Excludes accidental damage, liquid damage, unauthorised repairs and normal wear and tear. Proof of purchase may be required.",
    coverageNotes: coverageNotes || "",
  });
}

/** Extended warranty: starts the day after the latest current warranty ends. */
export async function extendWarranty(productId, { months, provider, terms }) {
  const latest = await Warranty.findOne({ productId }).sort({ endDate: -1 });
  if (!latest) throw new Error("No existing warranty to extend");
  const start = new Date(latest.endDate);
  start.setDate(start.getDate() + 1);
  return Warranty.create({
    ownerId: latest.ownerId,
    productId,
    warrantyCode: await uniqueWarrantyCode(),
    type: "extended",
    startDate: start,
    endDate: addMonths(start, months),
    durationMonths: months,
    provider: provider || latest.provider,
    verification: "verified",
    terms: terms || "Extended warranty. Same coverage as the standard warranty unless stated otherwise.",
  });
}

/** The warranty that currently applies to a product (active one first, else most recent). */
export async function currentWarrantyFor(productId, now = new Date()) {
  const list = await Warranty.find({ productId }).sort({ startDate: 1 }).lean();
  if (!list.length) return null;
  const covering = list.find((w) => new Date(w.startDate) <= now && endOfDay(new Date(w.endDate)) >= now);
  return covering || list[list.length - 1];
}

export function decorateWarranty(w, reminderDays) {
  if (!w) return w;
  return {
    ...w,
    status: computeWarrantyStatus(w, { reminderDays }),
    daysRemaining: daysRemaining(w),
    progress: warrantyProgress(w),
  };
}
