import { subMonths, startOfMonth, format } from "date-fns";
import { User, Product, Warranty, Claim, ServiceRequest, Notification } from "@/models";
import { OPEN_CLAIM_STATUSES, OPEN_SERVICE_STATUSES } from "@/lib/constants";
import { computeWarrantyStatus } from "./warrantyService";
import mongoose from "mongoose";

export async function customerOverview(userId, reminderDays = 30) {
  const oid = new mongoose.Types.ObjectId(userId);
  const products = await Product.find({ ownerId: oid, isArchived: false }).select("_id").lean();
  const productIds = products.map((p) => p._id);
  const warranties = await Warranty.find({ productId: { $in: productIds } }).lean();
  const counts = { active: 0, expiring_soon: 0, expired: 0, pending_verification: 0, not_yet_active: 0 };
  // Count the best (current) warranty per product
  const byProduct = new Map();
  const now = new Date();
  for (const w of warranties) {
    const key = String(w.productId);
    const covering = new Date(w.startDate) <= now && new Date(w.endDate) >= now;
    if (!byProduct.has(key) || covering) byProduct.set(key, w);
  }
  for (const w of byProduct.values()) counts[computeWarrantyStatus(w, { reminderDays })]++;

  const [openClaims, openServices, unread] = await Promise.all([
    Claim.countDocuments({ ownerId: oid, status: { $in: OPEN_CLAIM_STATUSES } }),
    ServiceRequest.countDocuments({ ownerId: oid, status: { $in: OPEN_SERVICE_STATUSES } }),
    Notification.countDocuments({ ownerId: oid, isRead: false }),
  ]);
  return {
    products: products.length,
    activeWarranties: counts.active + counts.expiring_soon,
    expiringSoon: counts.expiring_soon,
    expired: counts.expired,
    pending: counts.pending_verification,
    openClaims,
    openServices,
    unread,
  };
}

export async function adminOverview() {
  const now = new Date();
  const [users, products, claimsByStatus, servicesByStatus, warranties, pendingVerification] = await Promise.all([
    User.countDocuments({ role: "customer" }),
    Product.countDocuments({ isArchived: false }),
    Claim.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    ServiceRequest.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Warranty.find().select("startDate endDate verification").lean(),
    Warranty.countDocuments({ verification: "pending" }),
  ]);
  let activeWarranties = 0;
  let expiredWarranties = 0;
  let expiringSoon = 0;
  for (const w of warranties) {
    const s = computeWarrantyStatus({ ...w, verification: "verified" }, { now });
    if (s === "active") activeWarranties++;
    if (s === "expiring_soon") {
      activeWarranties++;
      expiringSoon++;
    }
    if (s === "expired") expiredWarranties++;
  }
  const claimMap = Object.fromEntries(claimsByStatus.map((c) => [c._id, c.count]));
  const serviceMap = Object.fromEntries(servicesByStatus.map((c) => [c._id, c.count]));

  // Monthly trend for the last 6 months
  const from = startOfMonth(subMonths(now, 5));
  const [productTrend, claimTrend] = await Promise.all([
    Product.aggregate([
      { $match: { createdAt: { $gte: from } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, count: { $sum: 1 } } },
    ]),
    Claim.aggregate([
      { $match: { submittedAt: { $gte: from } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$submittedAt" } }, count: { $sum: 1 } } },
    ]),
  ]);
  const trend = [];
  for (let i = 5; i >= 0; i--) {
    const d = subMonths(now, i);
    const key = format(d, "yyyy-MM");
    trend.push({
      month: format(d, "MMM"),
      products: productTrend.find((t) => t._id === key)?.count ?? 0,
      claims: claimTrend.find((t) => t._id === key)?.count ?? 0,
    });
  }
  const claimTypes = await Claim.aggregate([{ $group: { _id: "$claimType", count: { $sum: 1 } } }, { $sort: { count: -1 } }]);

  return {
    users,
    products,
    activeWarranties,
    expiredWarranties,
    expiringSoon,
    pendingVerification,
    pendingClaims: (claimMap.submitted ?? 0) + (claimMap.under_review ?? 0),
    openServices: OPEN_SERVICE_STATUSES.reduce((s, k) => s + (serviceMap[k] ?? 0), 0),
    claimsByStatus: claimMap,
    servicesByStatus: serviceMap,
    trend,
    claimTypes: claimTypes.map((c) => ({ name: c._id, value: c.count })),
  };
}
