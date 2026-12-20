import Link from "next/link";
import { Download } from "lucide-react";
import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { Claim, Product, User } from "@/models";
import { CLAIM_STATUS, CLAIM_STATUSES, CLAIM_TYPES } from "@/lib/constants";
import { escapeRegex, formatDate, serialize } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import FilterBar from "@/components/FilterBar";

export const metadata = { title: "Claims review" };

export default async function AdminClaimsPage({ searchParams }) {
  await requirePageUser(["admin"]);
  const sp = await searchParams;
  await connectDB();
  const filter = {};
  if (CLAIM_STATUSES.includes(sp.status)) filter.status = sp.status;
  if (CLAIM_TYPES.includes(sp.type)) filter.claimType = sp.type;
  if (sp.from || sp.to) {
    filter.submittedAt = {};
    if (sp.from) filter.submittedAt.$gte = new Date(sp.from);
    if (sp.to) filter.submittedAt.$lte = new Date(`${sp.to}T23:59:59`);
  }
  if (sp.q) {
    const rx = new RegExp(escapeRegex(sp.q), "i");
    const [users, products] = await Promise.all([
      User.find({ $or: [{ name: rx }, { email: rx }] }).select("_id").lean(),
      Product.find({ $or: [{ productName: rx }, { serialNumber: rx }, { brand: rx }] }).select("_id").lean(),
    ]);
    filter.$or = [{ claimNumber: rx }, { ownerId: { $in: users.map((u) => u._id) } }, { productId: { $in: products.map((p) => p._id) } }];
  }
  const claims = serialize(
    await Claim.find(filter).populate("productId", "productName brand serialNumber").populate("ownerId", "name email").sort({ submittedAt: -1 }).limit(300).lean()
  );
  const exportQs = new URLSearchParams({ type: "claims", ...(sp.status ? { status: sp.status } : {}), ...(sp.from ? { from: sp.from } : {}), ...(sp.to ? { to: sp.to } : {}) });

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Warranty claims"
        description={`${claims.length} claim${claims.length === 1 ? "" : "s"} shown`}
        actions={<a href={`/api/admin/export?${exportQs}`} className="btn-outline"><Download className="h-4 w-4" /> Export CSV</a>}
      />
      <FilterBar
        fields={[
          { name: "q", type: "search", label: "Search", placeholder: "Claim #, customer, product or serial" },
          { name: "status", type: "select", label: "Status", options: Object.entries(CLAIM_STATUS).map(([value, m]) => ({ value, label: m.label })) },
          { name: "type", type: "select", label: "Type", options: CLAIM_TYPES.map((t) => ({ value: t, label: t })) },
          { name: "from", type: "date", label: "From" },
          { name: "to", type: "date", label: "To" },
        ]}
      />
      <DataTable
        rows={claims}
        columns={[
          { key: "no", label: "Claim #", render: (c) => <Link href={`/admin/claims/${c._id}`} className="font-mono text-xs font-semibold text-accent-600 hover:underline">{c.claimNumber}</Link> },
          { key: "customer", label: "Customer", render: (c) => <span>{c.ownerId?.name}<span className="block text-xs text-muted">{c.ownerId?.email}</span></span> },
          { key: "product", label: "Product", render: (c) => <span>{c.productId?.productName}<span className="block font-mono text-xs text-muted">{c.productId?.serialNumber}</span></span> },
          { key: "type", label: "Type", render: (c) => c.claimType, hideOnMobile: true },
          { key: "date", label: "Submitted", render: (c) => formatDate(c.submittedAt) },
          { key: "elig", label: "Warranty", render: (c) => <StatusBadge status={c.eligibility?.warrantyStatus} />, hideOnMobile: true },
          { key: "status", label: "Status", render: (c) => <StatusBadge kind="claim" status={c.status} /> },
          { key: "act", label: "", render: (c) => <Link href={`/admin/claims/${c._id}`} className="btn-gold py-1.5 text-xs">Open</Link>, hideOnMobile: true },
        ]}
      />
    </>
  );
}
