import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { User, Warranty } from "@/models";
import { decorateWarranty } from "@/services/warrantyService";
import { formatDate, serialize } from "@/lib/utils";
import { WARRANTY_STATUS } from "@/lib/constants";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import DataTable from "@/components/DataTable";
import FilterBar from "@/components/FilterBar";
import EmptyState from "@/components/EmptyState";

export const metadata = { title: "Warranties" };

export default async function WarrantiesPage({ searchParams }) {
  const user = await requirePageUser(["customer"]);
  const { status } = await searchParams;
  await connectDB();
  const me = await User.findById(user.id).lean();
  const list = await Warranty.find({ ownerId: user.id })
    .populate("productId", "productName brand model serialNumber isArchived")
    .sort({ endDate: 1 })
    .lean();
  let rows = list
    .filter((w) => w.productId && !w.productId.isArchived)
    .map((w) => decorateWarranty(w, me?.preferences?.reminderDays));
  if (status === "active") rows = rows.filter((w) => ["active", "expiring_soon"].includes(w.status));
  else if (status) rows = rows.filter((w) => w.status === status);
  rows = serialize(rows);

  return (
    <>
      <PageHeader eyebrow="Warranties" title="Digital Warranties" description="Every warranty card linked to your products." />
      <FilterBar
        fields={[{ name: "status", type: "select", label: "Status", options: Object.entries(WARRANTY_STATUS).map(([value, m]) => ({ value, label: m.label })) }]}
      />
      {list.length === 0 ? (
        <EmptyState icon={ShieldCheck} title="No warranties yet" description="Warranties are created when you register a product." actionHref="/dashboard/products/new" actionLabel="Register product" />
      ) : (
        <DataTable
          rows={rows}
          empty="No warranties match this filter."
          columns={[
            { key: "product", label: "Product", render: (w) => (
              <Link href={`/dashboard/warranties/${w._id}`} className="font-semibold text-gold-950 hover:text-accent-600">
                {w.productId.productName}
                <span className="block text-xs font-normal text-muted">{w.productId.brand} · {w.productId.model}</span>
              </Link>
            ) },
            { key: "code", label: "Code", render: (w) => <span className="font-mono text-xs">{w.warrantyCode}</span>, hideOnMobile: true },
            { key: "type", label: "Type", render: (w) => <span className="capitalize">{w.type}</span>, hideOnMobile: true },
            { key: "end", label: "Expires", render: (w) => formatDate(w.endDate) },
            { key: "days", label: "Days left", render: (w) => (w.status === "expired" ? "—" : w.daysRemaining) },
            { key: "status", label: "Status", render: (w) => <StatusBadge status={w.status} /> },
          ]}
        />
      )}
    </>
  );
}
