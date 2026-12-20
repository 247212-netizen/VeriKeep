import { handler, ok } from "@/lib/api";
import { requireApiUser } from "@/lib/permissions";
import { Notification } from "@/models";

export const GET = handler(async (req) => {
  const user = await requireApiUser();
  const unreadOnly = req.nextUrl.searchParams.get("unread") === "1";
  const filter = { ownerId: user.id, ...(unreadOnly ? { isRead: false } : {}) };
  const [items, unread] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).limit(100).lean(),
    Notification.countDocuments({ ownerId: user.id, isRead: false }),
  ]);
  return ok({ items, unread });
});

/** Mark all as read */
export const PATCH = handler(async () => {
  const user = await requireApiUser();
  const r = await Notification.updateMany({ ownerId: user.id, isRead: false }, { isRead: true });
  return ok({ updated: r.modifiedCount });
});
