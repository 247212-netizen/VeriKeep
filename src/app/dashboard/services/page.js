import { Wrench } from "lucide-react";
import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { ServiceRequest, Product } from "@/models";
import { SERVICE_STATUS, SERVICE_STATUSES } from "@/lib/constants";
import { formatDate, serialize } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import FilterBar from "@/components/FilterBar";
import EmptyState from "@/components/EmptyState";
import Alert from "@/components/Alert";
import NewServiceButton from "@/components/NewServiceButton";
import CancelServiceButton from "@/components/CancelServiceButton";

export const metadata = { title: "Service Requests" };

export default async function ServicesPage({ searchParams }) {
  const user = await requirePageUser(["customer"]);
  const sp = await searchParams;
  await connectDB();
  const filter = { ownerId: user.id };
  if (SERVICE_STATUSES.includes(sp.status)) filter.status = sp.status;
  const [requests, products] = await Promise.all([
    ServiceRequest.find(filter).populate("productId", "productName brand model").populate("assignedTo", "name").sort({ createdAt: -1 }).lean(),
    Product.find({ ownerId: user.id, isArchived: false }).select("productName brand model").sort({ productName: 1 }).lean(),
  ]);
  const data = serialize({ requests, products });

  return (
    <>
      <PageHeader
        eyebrow="Service"
        title="Repair & Maintenance"
        description="Request repairs or servicing and follow their progress."
        actions={<NewServiceButton products={data.products} initialOpen={!!sp.new} defaultProductId={sp.productId} />}
      />
      {sp.created && <Alert tone="success" className="mb-5">Service request sent. We&apos;ll keep you updated.</Alert>}
      <FilterBar fields={[{ name: "status", type: "select", label: "Status", options: Object.entries(SERVICE_STATUS).map(([value, m]) => ({ value, label: m.label })) }]} />
      {data.requests.length === 0 ? (
        <EmptyState icon={Wrench} title="No service requests" description="Need a repair, inspection or maintenance? Create a request." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.requests.map((r) => (
            <article key={r._id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-gold-700">{r.requestNumber}</p>
                  <h3 className="font-semibold text-gold-950">{r.productId?.productName}</h3>
                  <p className="text-sm text-muted">{r.requestType}{r.claimId ? " · from warranty claim" : ""}</p>
                </div>
                <StatusBadge kind="service" status={r.status} />
              </div>
              <p className="mt-3 line-clamp-3 text-sm">{r.description}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div><dt className="text-gold-700">Requested</dt><dd>{formatDate(r.createdAt)}</dd></div>
                <div><dt className="text-gold-700">Preferred date</dt><dd>{formatDate(r.preferredDate)}</dd></div>
                <div><dt className="text-gold-700">Scheduled</dt><dd>{formatDate(r.scheduledAt)}</dd></div>
                <div><dt className="text-gold-700">Technician</dt><dd>{r.assignedTo?.name ?? "Not yet assigned"}</dd></div>
              </dl>
              {r.serviceNotes && <p className="mt-3 rounded-lg bg-gold-50 px-3 py-2 text-xs text-gold-900"><span className="font-semibold">Service notes:</span> {r.serviceNotes}</p>}
              {["requested", "scheduled"].includes(r.status) && (
                <div className="mt-3 text-right"><CancelServiceButton id={r._id} /></div>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
