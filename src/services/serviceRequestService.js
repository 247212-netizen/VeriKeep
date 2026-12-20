import { ServiceRequest, Product, User, AuditLog } from "@/models";
import { ApiError } from "@/lib/api";
import { SERVICE_STATUS } from "@/lib/constants";
import { notify } from "./notificationService";
import { makeCode } from "./codes";

export async function createServiceRequest(user, data) {
  const product = await Product.findOne({ _id: data.productId, ownerId: user.id, isArchived: false });
  if (!product) throw new ApiError(404, "Product not found.");
  const open = await ServiceRequest.exists({
    productId: product._id,
    requestType: data.requestType,
    status: { $in: ["requested", "scheduled", "in_progress"] },
  });
  if (open) throw new ApiError(409, `There is already an open ${data.requestType.toLowerCase()} request for this product.`);

  const request = await ServiceRequest.create({
    requestNumber: makeCode("SRV"),
    ownerId: user.id,
    productId: product._id,
    requestType: data.requestType,
    description: data.description,
    preferredDate: data.preferredDate ? new Date(data.preferredDate) : undefined,
    history: [{ status: "requested", note: "Request created", by: user.id }],
  });
  await notify(user.id, {
    title: "Service request received",
    message: `${data.requestType} request ${request.requestNumber} for ${product.productName} has been received.`,
    type: "service",
    relatedRecordId: request._id,
    link: "/dashboard/services",
  });
  return request;
}

/**
 * Customers may only cancel their own open requests.
 * Staff may update status/schedule/notes on requests assigned to them.
 * Admins may update anything, including assignment.
 */
export async function updateServiceRequest(user, id, data) {
  const request = await ServiceRequest.findById(id).populate("productId", "productName");
  if (!request) throw new ApiError(404, "Service request not found.");

  if (user.role === "customer") {
    if (String(request.ownerId) !== user.id) throw new ApiError(404, "Service request not found.");
    const keys = Object.keys(data).filter((k) => data[k] !== undefined);
    if (keys.some((k) => k !== "status") || data.status !== "cancelled")
      throw new ApiError(403, "You can only cancel your own request.");
    if (!["requested", "scheduled"].includes(request.status))
      throw new ApiError(422, "This request can no longer be cancelled.");
  }
  if (user.role === "staff") {
    if (String(request.assignedTo) !== user.id) throw new ApiError(403, "This request is not assigned to you.");
    if (data.assignedTo !== undefined) throw new ApiError(403, "Only administrators can reassign requests.");
  }

  if (data.assignedTo !== undefined) {
    if (data.assignedTo) {
      const staff = await User.findOne({ _id: data.assignedTo, role: { $in: ["staff", "admin"] }, isActive: true });
      if (!staff) throw new ApiError(422, "Choose a valid staff member.");
    }
    request.assignedTo = data.assignedTo || undefined;
  }
  if (data.scheduledAt !== undefined) request.scheduledAt = data.scheduledAt ? new Date(data.scheduledAt) : undefined;
  if (data.serviceNotes !== undefined) request.serviceNotes = data.serviceNotes;

  const statusChanged = data.status && data.status !== request.status;
  if (statusChanged) {
    if (["completed", "cancelled"].includes(request.status))
      throw new ApiError(422, "This request is already closed.");
    request.status = data.status;
    if (data.status === "completed") request.completedAt = new Date();
    if (data.status === "scheduled" && !request.scheduledAt) throw new ApiError(422, "Set a scheduled date first.");
  }
  request.history.push({
    status: request.status,
    note: statusChanged ? `Status changed to ${SERVICE_STATUS[request.status].label}` : "Details updated",
    by: user.id,
  });
  await request.save();

  if (statusChanged && user.role !== "customer") {
    await notify(request.ownerId, {
      title: `Service ${SERVICE_STATUS[request.status].label.toLowerCase()}`,
      message: `${request.requestType} request ${request.requestNumber} for ${request.productId.productName} is now "${
        SERVICE_STATUS[request.status].label
      }".`,
      type: "service",
      relatedRecordId: request._id,
      link: "/dashboard/services",
    });
  }
  if (user.role !== "customer") {
    await AuditLog.create({ actorId: user.id, action: "service.update", entity: "ServiceRequest", entityId: request._id, details: data });
  }
  return request;
}
