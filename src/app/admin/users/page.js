import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { User, Product } from "@/models";
import { escapeRegex, formatDate, serialize } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import DataTable from "@/components/DataTable";
import FilterBar from "@/components/FilterBar";
import UserRowActions from "@/components/UserRowActions";

export const metadata = { title: "Users" };

export default async function AdminUsersPage({ searchParams }) {
  const me = await requirePageUser(["admin"]);
  const sp = await searchParams;
  await connectDB();
  const filter = {};
  if (["customer", "staff", "admin"].includes(sp.role)) filter.role = sp.role;
  if (sp.q) {
    const rx = new RegExp(escapeRegex(sp.q), "i");
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const users = await User.find(filter).sort({ createdAt: -1 }).limit(300).lean();
  const counts = await Product.aggregate([
    { $match: { ownerId: { $in: users.map((u) => u._id) }, isArchived: false } },
    { $group: { _id: "$ownerId", n: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  const rows = serialize(users.map((u) => ({ ...u, products: countMap[String(u._id)] ?? 0 })));

  return (
    <>
      <PageHeader eyebrow="Administration" title="Users" description="Manage customer, staff and administrator accounts." />
      <FilterBar
        fields={[
          { name: "q", type: "search", label: "Search", placeholder: "Name or email" },
          { name: "role", type: "select", label: "Role", options: [{ value: "customer", label: "Customer" }, { value: "staff", label: "Staff" }, { value: "admin", label: "Admin" }] },
        ]}
      />
      <DataTable
        rows={rows}
        columns={[
          { key: "n", label: "Name", render: (u) => <span className="font-semibold text-gold-950">{u.name}<span className="block text-xs font-normal text-muted">{u.email}</span></span> },
          { key: "r", label: "Role", render: (u) => <span className="capitalize">{u.role}</span> },
          { key: "p", label: "Products", render: (u) => u.products },
          { key: "j", label: "Joined", render: (u) => formatDate(u.createdAt), hideOnMobile: true },
          { key: "l", label: "Last login", render: (u) => formatDate(u.lastLoginAt), hideOnMobile: true },
          { key: "s", label: "Status", render: (u) => <span className={u.isActive ? "text-emerald-700" : "text-red-600"}>{u.isActive ? "Active" : "Disabled"}</span> },
          { key: "a", label: "", render: (u) => <UserRowActions user={u} isSelf={u._id === me.id} /> },
        ]}
      />
    </>
  );
}
