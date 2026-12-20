import Link from "next/link";
import { BadgeCheck, ClipboardList, Package, ShieldCheck, ShieldX, Users, Wrench, AlertTriangle } from "lucide-react";
import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { adminOverview } from "@/services/statsService";
import { Claim, ServiceRequest } from "@/models";
import { formatDate, serialize } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import DataTable from "@/components/DataTable";
import { TrendChart, BarList } from "@/components/AdminCharts";

export const metadata = { title: "Admin overview" };

export default async function AdminHome() {
  await requirePageUser(["admin"]);
  await connectDB();
  const [stats, pending, queue] = await Promise.all([
    adminOverview(),
    Claim.find({ status: { $in: ["submitted", "under_review"] } })
      .populate("productId", "productName")
      .populate("ownerId", "name")
      .sort({ submittedAt: 1 })
      .limit(6)
      .lean(),
    ServiceRequest.find({ status: { $in: ["requested", "scheduled", "in_progress"] } })
      .populate("productId", "productName")
      .populate("assignedTo", "name")
      .sort({ createdAt: 1 })
      .limit(6)
      .lean(),
  ]);
  const data = serialize({ stats, pending, queue });

  return (
    <>
      <PageHeader eyebrow="Administration" title="Platform overview" description="Claims, warranties and service workload at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Customers" value={data.stats.users} icon={Users} href="/admin/users" />
        <StatCard label="Registered Products" value={data.stats.products} icon={Package} href="/admin/products" />
        <StatCard label="Pending Claims" value={data.stats.pendingClaims} icon={ClipboardList} href="/admin/claims?status=submitted" highlight={data.stats.pendingClaims > 0} />
        <StatCard label="Open Service Requests" value={data.stats.openServices} icon={Wrench} href="/admin/services" />
        <StatCard label="Active Warranties" value={data.stats.activeWarranties} icon={ShieldCheck} />
        <StatCard label="Expiring in 30 days" value={data.stats.expiringSoon} icon={AlertTriangle} />
        <StatCard label="Expired Warranties" value={data.stats.expiredWarranties} icon={ShieldX} />
        <StatCard label="Awaiting Verification" value={data.stats.pendingVerification} icon={BadgeCheck} href="/admin/products?verification=pending" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="card p-5 lg:col-span-3">
          <h2 className="mb-3 font-semibold text-gold-950">Activity · last 6 months</h2>
          <TrendChart data={data.stats.trend} />
        </section>
        <section className="card p-5 lg:col-span-2">
          <h2 className="mb-3 font-semibold text-gold-950">Most common claim reasons</h2>
          <BarList data={data.stats.claimTypes} />
        </section>
      </div>

      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-gold-950">Claims waiting for review</h2>
          <Link href="/admin/claims" className="text-sm font-semibold text-accent-600 hover:underline">All claims</Link>
        </div>
        <DataTable
          rows={data.pending}
          empty="No claims waiting. Nice work!"
          columns={[
            { key: "no", label: "Claim #", render: (c) => <Link href={`/admin/claims/${c._id}`} className="font-mono text-xs font-semibold text-accent-600 hover:underline">{c.claimNumber}</Link> },
            { key: "customer", label: "Customer", render: (c) => c.ownerId?.name },
            { key: "product", label: "Product", render: (c) => c.productId?.productName },
            { key: "date", label: "Submitted", render: (c) => formatDate(c.submittedAt) },
            { key: "status", label: "Status", render: (c) => <StatusBadge kind="claim" status={c.status} /> },
            { key: "act", label: "", render: (c) => <Link href={`/admin/claims/${c._id}`} className="btn-gold py-1.5 text-xs">Review</Link>, hideOnMobile: true },
          ]}
        />
      </section>

      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-gold-950">Service queue</h2>
          <Link href="/admin/services" className="text-sm font-semibold text-accent-600 hover:underline">Manage queue</Link>
        </div>
        <DataTable
          rows={data.queue}
          empty="The service queue is empty."
          columns={[
            { key: "no", label: "Request #", render: (r) => <span className="font-mono text-xs">{r.requestNumber}</span> },
            { key: "product", label: "Product", render: (r) => r.productId?.productName },
            { key: "type", label: "Type", render: (r) => r.requestType },
            { key: "who", label: "Assigned", render: (r) => r.assignedTo?.name ?? <span className="text-accent-600">Unassigned</span> },
            { key: "status", label: "Status", render: (r) => <StatusBadge kind="service" status={r.status} /> },
          ]}
        />
      </section>
    </>
  );
}
