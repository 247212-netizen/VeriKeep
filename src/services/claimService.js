import { Claim, Product, ServiceRequest, AuditLog } from "@/models";
import { ApiError } from "@/lib/api";
import { CLAIM_STATUS } from "@/lib/constants";
import { checkClaimEligibility, currentWarrantyFor } from "./warrantyService";
import { notify } from "./notificationService";
import { makeCode } from "./codes";

// Allowed status transitions keep the workflow consistent.
const TRANSITIONS = {
  submitted: ["under_review", "needs_info", "approved", "rejected"],
  under_review: ["needs_info", "approved", "rejected"],
  needs_info: ["under_review", "approved", "rejected", "submitted"],
  approved: ["resolved"],
  rejected: ["under_review"],
  resolved: [],
};

export async function submitClaim(user, data) {
  const product = await Product.findOne({ _id: data.productId, ownerId: user.id, isArchived: false });
  if (!product) throw new ApiError(404, "Product not found.");

  const warranty = await currentWarrantyFor(product._id);
  const eligibility = checkClaimEligibility(warranty);
  if (!eligibility.eligible) throw new ApiError(422, eligibility.note);

  const open = await Claim.exists({
    productId: product._id,
    status: { $in: ["submitted", "under_review", "needs_info"] },
  });
  if (open) throw new ApiError(409, "This product already has an open claim. Please wait for it to be reviewed.");

  const claim = await Claim.create({
    claimNumber: makeCode("CLM"),
    ownerId: user.id,
    productId: product._id,
    warrantyId: warranty._id,
    claimType: data.claimType,
    issueDescription: data.issueDescription,
    attachments: data.attachments,
    status: "submitted",
    eligibility: { warrantyStatus: eligibility.status, eligible: eligibility.eligible, note: eligibility.note },
    history: [{ status: "submitted", note: "Claim submitted", byRole: "customer", by: user.id }],
  });

  await notify(user.id, {
    title: "Claim submitted",
    message: `Your claim ${claim.claimNumber} for ${product.productName} has been received.`,
    type: "claim",
    relatedRecordId: claim._id,
    link: `/dashboard/claims/${claim._id}`,
  });
  return claim;
}

export async function reviewClaim(admin, claimId, { status, customerMessage, adminNotes, createServiceRequest }) {
  const claim = await Claim.findById(claimId).populate("productId", "productName");
  if (!claim) throw new ApiError(404, "Claim not found.");

  if (status !== claim.status && !TRANSITIONS[claim.status]?.includes(status)) {
    throw new ApiError(
      422,
      `A claim that is "${CLAIM_STATUS[claim.status].label}" cannot move to "${CLAIM_STATUS[status].label}".`
    );
  }

  const changed = status !== claim.status;
  claim.status = status;
  if (customerMessage !== undefined) claim.customerMessage = customerMessage;
  if (adminNotes !== undefined) claim.adminNotes = adminNotes;
  claim.reviewedBy = admin.id;
  claim.reviewedAt = new Date();
  claim.history.push({ status, note: customerMessage || (changed ? "Status updated" : "Notes updated"), byRole: "admin", by: admin.id });

  let serviceRequest = null;
  if (status === "approved" && createServiceRequest) {
    const existing = await ServiceRequest.findOne({ claimId: claim._id });
    serviceRequest =
      existing ||
      (await ServiceRequest.create({
        requestNumber: makeCode("SRV"),
        ownerId: claim.ownerId,
        productId: claim.productId._id,
        claimId: claim._id,
        requestType: "Repair",
        description: `Warranty repair for approved claim ${claim.claimNumber}: ${claim.issueDescription}`,
        history: [{ status: "requested", note: "Created from approved claim", by: admin.id }],
      }));
  }
  await claim.save();

  if (changed) {
    await notify(claim.ownerId, {
      title: `Claim ${CLAIM_STATUS[status].label.toLowerCase()}`,
      message: `Claim ${claim.claimNumber} for ${claim.productId.productName} is now "${CLAIM_STATUS[status].label}".${
        customerMessage ? ` Message: ${customerMessage}` : ""
      }`,
      type: "claim",
      relatedRecordId: claim._id,
      link: `/dashboard/claims/${claim._id}`,
    });
  }
  await AuditLog.create({
    actorId: admin.id,
    action: "claim.review",
    entity: "Claim",
    entityId: claim._id,
    details: { status, createServiceRequest: !!serviceRequest },
  });
  return { claim, serviceRequest };
}

/** Customer replies to a "needs more information" request; claim returns to review. */
export async function replyToClaim(user, claimId, { message, attachments }) {
  const claim = await Claim.findOne({ _id: claimId, ownerId: user.id });
  if (!claim) throw new ApiError(404, "Claim not found.");
  if (claim.status !== "needs_info") throw new ApiError(422, "This claim is not waiting for more information.");
  claim.attachments.push(...attachments);
  claim.status = "under_review";
  claim.history.push({ status: "under_review", note: `Customer reply: ${message}`, byRole: "customer", by: user.id });
  await claim.save();
  return claim;
}
