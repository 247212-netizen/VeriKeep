import { differenceInCalendarDays, endOfDay, startOfDay } from "date-fns";
import { DEFAULT_REMINDER_DAYS } from "./constants.js";

/**
 * Single source of truth for warranty status.
 *
 * Boundary rule: a warranty is valid from the START of its start date until the
 * END of its end date (both days inclusive). "Expiring soon" means the end date
 * falls within the reminder window (default 30 days).
 * Rejected verification is treated as Pending Verification for display, and
 * blocks claims.
 */
export function computeWarrantyStatus(warranty, { now = new Date(), reminderDays = DEFAULT_REMINDER_DAYS } = {}) {
  if (!warranty) return "pending_verification";
  if (warranty.verification && warranty.verification !== "verified") {
    // Still let an expired, unverified warranty show as expired.
    if (now > endOfDay(new Date(warranty.endDate))) return "expired";
    return "pending_verification";
  }
  const start = startOfDay(new Date(warranty.startDate));
  const end = endOfDay(new Date(warranty.endDate));
  if (now < start) return "not_yet_active";
  if (now > end) return "expired";
  if (differenceInCalendarDays(end, now) <= reminderDays) return "expiring_soon";
  return "active";
}

export function daysRemaining(warranty, now = new Date()) {
  if (!warranty) return 0;
  return Math.max(0, differenceInCalendarDays(endOfDay(new Date(warranty.endDate)), now));
}

export function warrantyProgress(warranty, now = new Date()) {
  const start = new Date(warranty.startDate).getTime();
  const end = endOfDay(new Date(warranty.endDate)).getTime();
  if (end <= start) return 100;
  return Math.min(100, Math.max(0, ((now.getTime() - start) / (end - start)) * 100));
}

/**
 * Claim eligibility is decided on the server only. The browser never decides.
 */
export function checkClaimEligibility(warranty, now = new Date()) {
  const status = computeWarrantyStatus(warranty, { now });
  if (!warranty) return { eligible: false, status, note: "No warranty record is linked to this product." };
  if (warranty.verification === "rejected")
    return { eligible: false, status, note: "This warranty failed verification. Please contact support." };
  if (status === "expired") return { eligible: false, status, note: "The warranty for this product has expired." };
  if (status === "not_yet_active") return { eligible: false, status, note: "The warranty period has not started yet." };
  if (status === "pending_verification")
    return { eligible: true, status, note: "Warranty awaiting verification. Claim accepted for manual review." };
  return { eligible: true, status, note: "Warranty is active." };
}

