export const ROLES = ["customer", "admin", "staff"];

export const WARRANTY_STATUS = {
  not_yet_active: { label: "Not Yet Active", tone: "slate" },
  active: { label: "Active", tone: "green" },
  expiring_soon: { label: "Expiring Soon", tone: "amber" },
  expired: { label: "Expired", tone: "red" },
  pending_verification: { label: "Pending Verification", tone: "amber" },
};

export const CLAIM_STATUS = {
  submitted: { label: "Submitted", tone: "blue" },
  under_review: { label: "Under Review", tone: "amber" },
  needs_info: { label: "Needs More Information", tone: "orange" },
  approved: { label: "Approved", tone: "green" },
  rejected: { label: "Rejected", tone: "red" },
  resolved: { label: "Resolved", tone: "slate" },
};
export const CLAIM_STATUSES = Object.keys(CLAIM_STATUS);
export const OPEN_CLAIM_STATUSES = ["submitted", "under_review", "needs_info", "approved"];

export const CLAIM_TYPES = [
  "Manufacturing Defect",
  "Hardware Failure",
  "Software Issue",
  "Damaged on Arrival",
  "Missing Parts",
  "Performance Issue",
  "Other",
];

export const SERVICE_STATUS = {
  requested: { label: "Requested", tone: "blue" },
  scheduled: { label: "Scheduled", tone: "amber" },
  in_progress: { label: "In Progress", tone: "orange" },
  completed: { label: "Completed", tone: "green" },
  cancelled: { label: "Cancelled", tone: "slate" },
};
export const SERVICE_STATUSES = Object.keys(SERVICE_STATUS);
export const OPEN_SERVICE_STATUSES = ["requested", "scheduled", "in_progress"];

export const SERVICE_TYPES = ["Repair", "Maintenance", "Inspection", "Installation", "Replacement"];

export const PRODUCT_CATEGORIES = [
  "Electronics",
  "Home Appliance",
  "Mobile & Tablet",
  "Computer & Laptop",
  "Audio",
  "Kitchen",
  "Automotive",
  "Furniture",
  "Other",
];

export const DEFAULT_REMINDER_DAYS = 30;
