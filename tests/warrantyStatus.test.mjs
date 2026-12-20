import { test } from "node:test";
import assert from "node:assert/strict";
import { computeWarrantyStatus, checkClaimEligibility, daysRemaining } from "../src/lib/warrantyStatus.js";

const d = (s) => new Date(s);
const w = (start, end, verification = "verified") => ({ startDate: d(start), endDate: d(end), verification });
const now = d("2026-06-15T12:00:00");

test("not yet active before start date", () => {
  assert.equal(computeWarrantyStatus(w("2026-07-01", "2027-07-01"), { now }), "not_yet_active");
});
test("active inside the period", () => {
  assert.equal(computeWarrantyStatus(w("2026-01-01", "2027-01-01"), { now }), "active");
});
test("expiring soon inside the reminder window", () => {
  assert.equal(computeWarrantyStatus(w("2025-07-01", "2026-07-01"), { now }), "expiring_soon");
  assert.equal(computeWarrantyStatus(w("2025-07-01", "2026-07-01"), { now, reminderDays: 7 }), "active");
});
test("end date is inclusive (valid until end of that day)", () => {
  const lastDay = d("2026-06-15T23:00:00");
  assert.notEqual(computeWarrantyStatus(w("2025-06-15", "2026-06-15"), { now: lastDay }), "expired");
  assert.equal(computeWarrantyStatus(w("2025-06-15", "2026-06-15"), { now: d("2026-06-16T00:30:00") }), "expired");
});
test("expired after end date", () => {
  assert.equal(computeWarrantyStatus(w("2024-01-01", "2025-01-01"), { now }), "expired");
});
test("unverified warranty shows pending verification", () => {
  assert.equal(computeWarrantyStatus(w("2026-01-01", "2027-01-01", "pending"), { now }), "pending_verification");
});
test("claim eligibility rules", () => {
  assert.equal(checkClaimEligibility(w("2026-01-01", "2027-01-01"), now).eligible, true);
  assert.equal(checkClaimEligibility(w("2024-01-01", "2025-01-01"), now).eligible, false);
  assert.equal(checkClaimEligibility(w("2026-07-01", "2027-07-01"), now).eligible, false);
  assert.equal(checkClaimEligibility(w("2026-01-01", "2027-01-01", "rejected"), now).eligible, false);
  assert.equal(checkClaimEligibility(w("2026-01-01", "2027-01-01", "pending"), now).eligible, true);
  assert.equal(checkClaimEligibility(null, now).eligible, false);
});
test("days remaining never negative", () => {
  assert.equal(daysRemaining(w("2024-01-01", "2025-01-01"), now), 0);
});
