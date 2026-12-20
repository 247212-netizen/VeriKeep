import { handler, ApiError } from "@/lib/api";
import { requireApiUser } from "@/lib/permissions";
import { Claim, ServiceRequest, Warranty, Product } from "@/models";
import { toCsv, formatDate } from "@/lib/utils";
import { CLAIM_STATUS, SERVICE_STATUS, WARRANTY_STATUS } from "@/lib/constants";
import { computeWarrantyStatus } from "@/services/warrantyService";

function range(sp, field) {
  const from = sp.get("from");
  const to = sp.get("to");
  if (!from && !to) return {};
  const r = {};
  if (from) r.$gte = new Date(from);
  if (to) r.$lte = new Date(`${to}T23:59:59`);
  return { [field]: r };
}

export const GET = handler(async (req) => {
  await requireApiUser(["admin"]);
  const sp = req.nextUrl.searchParams;
  const type = sp.get("type");
  const status = sp.get("status");
  let csv;

  if (type === "claims") {
    const filter = { ...range(sp, "submittedAt"), ...(status ? { status } : {}) };
    const rows = await Claim.find(filter).populate("productId ownerId").sort({ submittedAt: -1 }).lean();
    csv = toCsv(rows, [
      { label: "Claim #", value: (r) => r.claimNumber },
      { label: "Customer", value: (r) => r.ownerId?.name },
      { label: "Email", value: (r) => r.ownerId?.email },
      { label: "Product", value: (r) => r.productId?.productName },
      { label: "Serial", value: (r) => r.productId?.serialNumber },
      { label: "Type", value: (r) => r.claimType },
      { label: "Status", value: (r) => CLAIM_STATUS[r.status]?.label },
      { label: "Submitted", value: (r) => formatDate(r.submittedAt, "yyyy-MM-dd") },
      { label: "Reviewed", value: (r) => formatDate(r.reviewedAt, "yyyy-MM-dd") },
    ]);
  } else if (type === "services") {
    const filter = { ...range(sp, "createdAt"), ...(status ? { status } : {}) };
    const rows = await ServiceRequest.find(filter).populate("productId ownerId assignedTo").sort({ createdAt: -1 }).lean();
    csv = toCsv(rows, [
      { label: "Request #", value: (r) => r.requestNumber },
      { label: "Customer", value: (r) => r.ownerId?.name },
      { label: "Product", value: (r) => r.productId?.productName },
      { label: "Type", value: (r) => r.requestType },
      { label: "Status", value: (r) => SERVICE_STATUS[r.status]?.label },
      { label: "Assigned to", value: (r) => r.assignedTo?.name },
      { label: "Created", value: (r) => formatDate(r.createdAt, "yyyy-MM-dd") },
      { label: "Scheduled", value: (r) => formatDate(r.scheduledAt, "yyyy-MM-dd") },
      { label: "Completed", value: (r) => formatDate(r.completedAt, "yyyy-MM-dd") },
    ]);
  } else if (type === "warranties") {
    const rows = await Warranty.find(range(sp, "endDate")).populate("productId ownerId").sort({ endDate: 1 }).lean();
    const data = rows
      .map((w) => ({ ...w, status: computeWarrantyStatus(w) }))
      .filter((w) => !status || w.status === status);
    csv = toCsv(data, [
      { label: "Warranty code", value: (r) => r.warrantyCode },
      { label: "Customer", value: (r) => r.ownerId?.name },
      { label: "Product", value: (r) => r.productId?.productName },
      { label: "Serial", value: (r) => r.productId?.serialNumber },
      { label: "Type", value: (r) => r.type },
      { label: "Start", value: (r) => formatDate(r.startDate, "yyyy-MM-dd") },
      { label: "End", value: (r) => formatDate(r.endDate, "yyyy-MM-dd") },
      { label: "Status", value: (r) => WARRANTY_STATUS[r.status]?.label },
    ]);
  } else if (type === "products") {
    const rows = await Product.find({ isArchived: false, ...range(sp, "createdAt") }).populate("ownerId").sort({ createdAt: -1 }).lean();
    csv = toCsv(rows, [
      { label: "Product", value: (r) => r.productName },
      { label: "Brand", value: (r) => r.brand },
      { label: "Model", value: (r) => r.model },
      { label: "Category", value: (r) => r.category },
      { label: "Serial", value: (r) => r.serialNumber },
      { label: "Customer", value: (r) => r.ownerId?.name },
      { label: "Purchase date", value: (r) => formatDate(r.purchaseDate, "yyyy-MM-dd") },
      { label: "Seller", value: (r) => r.seller },
      { label: "Price", value: (r) => r.purchasePrice },
    ]);
  } else {
    throw new ApiError(400, "Unknown export type.");
  }

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="verikeep-${type}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
});
