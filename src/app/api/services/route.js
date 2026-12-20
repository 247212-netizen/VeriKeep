import { handler, ok, readJson } from "@/lib/api";
import { requireApiUser } from "@/lib/permissions";
import { serviceSchema } from "@/validations/service";
import { ServiceRequest } from "@/models";
import { createServiceRequest } from "@/services/serviceRequestService";
import { SERVICE_STATUSES } from "@/lib/constants";

export const GET = handler(async (req) => {
  const user = await requireApiUser();
  const filter = {};
  if (user.role === "customer") filter.ownerId = user.id;
  if (user.role === "staff") filter.assignedTo = user.id;
  const status = req.nextUrl.searchParams.get("status");
  if (status && SERVICE_STATUSES.includes(status)) filter.status = status;
  const items = await ServiceRequest.find(filter)
    .populate("productId", "productName brand model serialNumber")
    .populate("assignedTo", "name")
    .populate(user.role === "customer" ? [] : { path: "ownerId", select: "name email phone" })
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
  return ok(items);
});

export const POST = handler(async (req) => {
  const user = await requireApiUser(["customer"]);
  const data = serviceSchema.parse(await readJson(req));
  return ok(await createServiceRequest(user, data), 201);
});
