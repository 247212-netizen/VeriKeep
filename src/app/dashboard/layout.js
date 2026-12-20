import AppShell from "@/components/AppShell";
import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { Notification } from "@/models";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: "LayoutDashboard" },
  { href: "/dashboard/products", label: "My Products", icon: "Package" },
  { href: "/dashboard/warranties", label: "Warranties", icon: "ShieldCheck" },
  { href: "/dashboard/claims", label: "Claims", icon: "ClipboardList" },
  { href: "/dashboard/services", label: "Service Requests", icon: "Wrench" },
  { href: "/dashboard/notifications", label: "Notifications", icon: "Bell" },
  { href: "/dashboard/settings", label: "Settings", icon: "Settings" },
];

export default async function DashboardLayout({ children }) {
  const user = await requirePageUser(["customer"]);
  await connectDB();
  const unread = await Notification.countDocuments({ ownerId: user.id, isRead: false });
  return (
    <AppShell
      nav={NAV}
      homeHref="/dashboard"
      areaLabel="Customer"
      searchAction="/dashboard/products"
      unread={unread}
      user={{ name: user.name, role: user.role, notificationsHref: "/dashboard/notifications" }}
    >
      {children}
    </AppShell>
  );
}
