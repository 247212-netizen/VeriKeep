import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { Notification } from "@/models";
import { generateExpiryReminders } from "@/services/notificationService";
import { serialize } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import NotificationList from "@/components/NotificationList";

export const metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const user = await requirePageUser(["customer"]);
  await connectDB();
  await generateExpiryReminders(user.id);
  const items = serialize(await Notification.find({ ownerId: user.id }).sort({ createdAt: -1 }).limit(100).lean());
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow="Inbox" title="Notifications" description="Claim updates, service changes and warranty reminders." />
      <NotificationList items={items} />
    </div>
  );
}
