import { handler, ok } from "@/lib/api";
import { requireApiUser, ownerFilter } from "@/lib/permissions";
import { Warranty } from "@/models";
import { decorateWarranty } from "@/services/warrantyService";

export const GET = handler(async (req) => {
  const user = await requireApiUser();
  const status = req.nextUrl.searchParams.get("status");
  const list = await Warranty.find(ownerFilter(user))
    .populate("productId", "productName brand model serialNumber isArchived")
    .sort({ endDate: 1 })
    .lean();
  let items = list.filter((w) => w.productId && !w.productId.isArchived).map((w) => decorateWarranty(w));
  if (status) items = items.filter((w) => w.status === status);
  return ok(items);
});
