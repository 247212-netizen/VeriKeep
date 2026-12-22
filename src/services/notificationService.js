import { Notification, Warranty, Product, User } from "@/models";
import { computeWarrantyStatus, daysRemaining } from "./warrantyService";

export function notify(ownerId, { title, message, type = "system", relatedRecordId, link }) {
  return Notification.create({ ownerId, title, message, type, relatedRecordId, link });
}

/**
 * Creates "expiring soon" reminders for a user's warranties. Idempotent: each
 * warranty gets at most one reminder (tracked by `reminderSentAt`).
 * Called when the customer opens their dashboard, and by the scheduled
 * /api/cron/reminders job for everybody.
 */
export async function generateExpiryReminders(userId) {
  const user = await User.findById(userId).lean();
  if (!user) return 0;
  const reminderDays = user.preferences?.reminderDays ?? 30;
  const candidates = await Warranty.find({
    ownerId: userId,
    reminderSentAt: { $exists: false },
    endDate: { $gte: new Date(Date.now() - 86400000) },
  }).lean();

  let created = 0;
  for (const w of candidates) {
    // Expiry is about dates, not paperwork: a warranty still awaiting
    // verification must get its reminder too, so ignore verification here.
    // (A rejected warranty is not a valid warranty, so it gets none.)
    if (w.verification === "rejected") continue;
    if (computeWarrantyStatus({ ...w, verification: "verified" }, { reminderDays }) !== "expiring_soon") continue;
    // Claim the reminder first so concurrent requests cannot both send it.
    const claimed = await Warranty.updateOne(
      { _id: w._id, reminderSentAt: { $exists: false } },
      { $set: { reminderSentAt: new Date() } }
    );
    if (!claimed.modifiedCount) continue;
    const product = await Product.findById(w.productId).lean();
    const days = daysRemaining(w);
    await notify(userId, {
      title: "Warranty expiring soon",
      message: `The warranty for ${product?.productName ?? "your product"} expires in ${days} day${days === 1 ? "" : "s"}.`,
      type: "reminder",
      relatedRecordId: w._id,
      link: `/dashboard/warranties/${w._id}`,
    });
    created++;
  }
  return created;
}

export async function generateAllReminders() {
  const owners = await Warranty.distinct("ownerId", { reminderSentAt: { $exists: false } });
  let total = 0;
  for (const id of owners) total += await generateExpiryReminders(id);
  return total;
}
