import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { Claim, ServiceRequest, Warranty } from "@/models";
import { decorateWarranty } from "@/services/warrantyService";
import { formatDate, formatMoney, serialize } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import InfoList from "@/components/InfoList";
import Timeline from "@/components/Timeline";
import ClaimReviewForm from "@/components/forms/ClaimReviewForm";

export default async function AdminClaimDetail({ params }) {
  await requirePageUser(["admin"]);
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();
  await connectDB();
  const doc = await Claim.findById(id).populate("productId").populate("ownerId", "name email phone").lean();
  if (!doc) notFound();
  const [warranty, service, previous] = await Promise.all([
    Warranty.findById(doc.warrantyId).lean(),
    ServiceRequest.findOne({ claimId: doc._id }).lean(),
    Claim.countDocuments({ productId: doc.productId?._id, _id: { $ne: doc._id } }),
  ]);
  const { claim, w, svc } = serialize({ claim: doc, w: decorateWarranty(warranty), svc: service });
  const p = claim.productId;

  return (
    <>
      <PageHeader
        eyebrow={`Claim ${claim.claimNumber}`}
        title={p?.productName}
        description={`${claim.claimType} · submitted ${formatDate(claim.submittedAt, "dd MMM yyyy, HH:mm")}`}
        actions={<StatusBadge kind="claim" status={claim.status} className="text-sm" />}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card p-6">
            <h2 className="mb-2 font-display text-lg font-semibold text-gold-950">Issue</h2>
            <p className="whitespace-pre-line text-sm">{claim.issueDescription}</p>
            {claim.attachments?.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {claim.attachments.map((a, i) => (
                  <li key={i}>
                    <a href={a.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-gold-50 px-3 py-1.5 text-xs font-semibold text-gold-800 hover:bg-gold-100">
                      {a.name} <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <div className="grid gap-6 md:grid-cols-2">
            <section className="card p-6">
              <h2 className="mb-4 font-display text-lg font-semibold text-gold-950">Customer</h2>
              <InfoList items={[["Name", claim.ownerId?.name], ["Email", claim.ownerId?.email], ["Phone", claim.ownerId?.phone], ["Other claims on product", String(previous)]]} />
            </section>
            <section className="card p-6">
              <h2 className="mb-4 font-display text-lg font-semibold text-gold-950">Product & warranty</h2>
              <InfoList
                items={[
                  ["Brand / model", `${p?.brand} ${p?.model}`],
                  ["Serial", <span key="s" className="font-mono">{p?.serialNumber}</span>],
                  ["Purchased", `${formatDate(p?.purchaseDate)} · ${p?.seller ?? ""}`],
                  ["Price", formatMoney(p?.purchasePrice)],
                  ["Warranty", w ? <StatusBadge key="w" status={w.status} /> : "None"],
                  ["Valid", w ? `${formatDate(w.startDate)} – ${formatDate(w.endDate)}` : "—"],
                  ["Invoice", p?.invoiceUrl ? <a key="i" href={p.invoiceUrl} target="_blank" rel="noopener noreferrer" className="text-accent-600 hover:underline">View</a> : "Not attached"],
                  ["At submission", claim.eligibility?.note],
                ]}
              />
              <Link href={`/admin/products/${p?._id}`} className="mt-4 inline-block text-sm font-semibold text-accent-600 hover:underline">Manage product & warranty</Link>
            </section>
          </div>
          <section className="card p-6">
            <h2 className="mb-4 font-display text-lg font-semibold text-gold-950">History</h2>
            <Timeline items={claim.history} kind="claim" />
          </section>
        </div>
        <div className="space-y-6">
          <section className="card border-gold-300 p-6">
            <h2 className="mb-4 font-display text-lg font-semibold text-gold-950">Review</h2>
            <ClaimReviewForm claim={claim} hasService={!!svc} />
          </section>
          {svc && (
            <section className="card p-6">
              <h2 className="mb-2 font-semibold text-gold-950">Linked service request</h2>
              <div className="flex items-center justify-between text-sm">
                <span className="font-mono text-xs">{svc.requestNumber}</span>
                <StatusBadge kind="service" status={svc.status} />
              </div>
              <Link href="/admin/services" className="mt-3 inline-block text-sm font-semibold text-accent-600 hover:underline">Open service queue</Link>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
