import AppShell from "@/components/AppShell";
import { requirePageUser } from "@/lib/permissions";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: "LayoutDashboard" },
  { href: "/admin/claims", label: "Claims", icon: "ClipboardList" },
  { href: "/admin/products", label: "Products & Warranties", icon: "Package" },
  { href: "/admin/services", label: "Service Queue", icon: "Wrench" },
  { href: "/admin/users", label: "Users", icon: "Users" },
  { href: "/admin/reports", label: "Reports", icon: "FileBarChart" },
  { href: "/admin/settings", label: "Settings", icon: "Settings" },
];
const STAFF_NAV = [
  { href: "/admin/services", label: "My Service Queue", icon: "Wrench" },
  { href: "/admin/settings", label: "Settings", icon: "Settings" },
];

export default async function AdminLayout({ children }) {
  const user = await requirePageUser(["admin", "staff"]);
  const isAdmin = user.role === "admin";
  return (
    <AppShell
      nav={isAdmin ? ADMIN_NAV : STAFF_NAV}
      homeHref={isAdmin ? "/admin" : "/admin/services"}
      areaLabel={isAdmin ? "Administration" : "Service staff"}
      searchAction={isAdmin ? "/admin/products" : undefined}
      user={{ name: user.name, role: user.role }}
    >
      {children}
    </AppShell>
  );
}
