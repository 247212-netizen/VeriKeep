import { Download } from "lucide-react";
import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { ServiceRequest, User } from "@/models";
import { SERVICE_STATUS, SERVICE_STATUSES, SERVICE_TYPES } from "@/lib/constants";
import { formatDate, serialize } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import FilterBar from "@/components/FilterBar";
import ServiceManageButton from "@/components/forms/ServiceManageButton";

export const metadata = { title: "Service queue" };

export default async function AdminServicesPage({ searchParams }) {
  const user = await requirePageUser(["admin", "staff"]);
  const isAdmin = user.role === "admin";
  const sp = await searchParams;
  await connectDB();
  const filter = {};
  if (!isAdmin) filter.assignedTo = user.id; // staff only see their own assignments
  if (SERVICE_STATUSES.includes(sp.status)) filter.status = sp.status;
  else if (!sp.status) filter.status = { $in: ["requested", "scheduled", "in_progress"] };
  if (SERVICE_TYPES.includes(sp.type)) filter.requestType = sp.type;
  if (isAdmin && sp.assigned === "none") filter.assignedTo = { $exists: false };
  else if (isAdmin && /^[a-f\d]{24}$/i.test(sp.assigned ?? "")) filter.assignedTo = sp.assigned;

  const [requests, staff] = await Promise.all([
    ServiceRequest.find(filter)
      .populate("productId", "productName brand model serialNumber")
      .populate("ownerId", "name email phone")
      .populate("assignedTo", "name")
      .sort({ createdAt: 1 })
      .limit(300)
      .lean(),
    isAdmin ? User.find({ role: { $in: ["staff", "admin"] }, isActive: true }).select("name role").lean() : [],
  ]);
  const data = serialize({ requests, staff });

  return (
    <>
      <PageHeader
        eyebrow={isAdmin ? "Administration" : "Service staff"}
        title={isAdmin ? "Service request queue" : "My assigned requests"}
        description="Open requests are shown by default, oldest first."
        actions={isAdmin && <a href="/api/admin/export?type=services" className="btn-outline"><Download className="h-4 w-4" /> Export CSV</a>}
      />
      <FilterBar
        fields={[
          { name: "status", type: "select", label: "Status", options: [{ value: "all", label: "Any status" }, ...Object.entries(SERVICE_STATUS).map(([value, m]) => ({ value, label: m.label }))] },
          { name: "type", type: "select", label: "Type", options: SERVICE_TYPES.map((t) => ({ value: t, label: t })) },
          ...(isAdmin
            ? [{ name: "assigned", type: "select", label: "Technician", options: [{ value: "none", label: "Unassigned" }, ...data.staff.map((s) => ({ value: s._id, label: s.name }))] }]
            : []),
        ]}
      />
      <DataTable
        rows={data.requests}
        empty="No service requests match."
        columns={[
          { key: "no", label: "Request", render: (r) => <span><span className="font-mono text-xs font-semibold">{r.requestNumber}</span><span className="block text-xs text-muted">{r.requestType}{r.claimId ? " · claim" : ""}</span></span> },
          { key: "c", label: "Customer", render: (r) => <span>{r.ownerId?.name}<span className="block text-xs text-muted">{r.ownerId?.phone ?? r.ownerId?.email}</span></span> },
          { key: "p", label: "Product", render: (r) => r.productId?.productName },
          { key: "d", label: "Requested", render: (r) => formatDate(r.createdAt), hideOnMobile: true },
          { key: "s", label: "Scheduled", render: (r) => formatDate(r.scheduledAt ?? r.preferredDate) },
          { key: "a", label: "Technician", render: (r) => r.assignedTo?.name ?? <span className="text-accent-600">Unassigned</span> },
          { key: "st", label: "Status", render: (r) => <StatusBadge kind="service" status={r.status} /> },
          { key: "act", label: "", render: (r) => <ServiceManageButton request={r} staff={data.staff} canAssign={isAdmin} /> },
        ]}
      />
    </>
  );
}
