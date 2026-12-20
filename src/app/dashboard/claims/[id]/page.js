import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, MessageSquare } from "lucide-react";
import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { Claim, ServiceRequest } from "@/models";
import { formatDate, serialize } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import InfoList from "@/components/InfoList";
import Timeline from "@/components/Timeline";
import Alert from "@/components/Alert";
import ClaimReplyForm from "@/components/forms/ClaimReplyForm";

export default async function ClaimDetailPage({ params, searchParams }) {
  const user = await requirePageUser(["customer"]);
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();
  await connectDB();
  const doc = await Claim.findOne({ _id: id, ownerId: user.id })
    .select({ adminNotes: 0 }) // internal notes are never sent to customers
    .populate("productId", "productName brand model serialNumber")
    .lean();
  if (!doc) notFound();
  const service = await ServiceRequest.findOne({ claimId: doc._id }).lean();
  const claim = serialize(doc);

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader eyebrow={`Claim ${claim.claimNumber}`} title={claim.productId?.productName} description={claim.claimType} actions={<StatusBadge kind="claim" status={claim.status} className="text-sm" />} />
      {sp.new && <Alert tone="success" className="mb-5">Claim submitted. We&apos;ll notify you when its status changes.</Alert>}
      {claim.customerMessage && (
        <Alert tone="info" className="mb-5">
          <span className="font-semibold">Message from the VeriKeep team:</span> {claim.customerMessage}
        </Alert>
      )}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card p-6">
            <h2 className="mb-4 font-display text-lg font-semibold text-gold-950">Claim details</h2>
            <InfoList
              items={[
                ["Product", `${claim.productId?.brand} ${claim.productId?.model}`],
                ["Serial number", claim.productId?.serialNumber],
                ["Submitted", formatDate(claim.submittedAt, "dd MMM yyyy, HH:mm")],
                ["Last reviewed", formatDate(claim.reviewedAt)],
                ["Eligibility check", claim.eligibility?.note],
              ]}
            />
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-gold-700">Issue description</p>
              <p className="mt-1 whitespace-pre-line text-sm">{claim.issueDescription}</p>
            </div>
            {claim.attachments?.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-gold-700">Attachments</p>
                <ul className="mt-1 space-y-1">
                  {claim.attachments.map((a, i) => (
                    <li key={i}>
                      <a href={a.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-accent-600 hover:underline">
                        {a.name} <ExternalLink className="h-3 w-3" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
          {claim.status === "needs_info" && (
            <section className="card border-accent-400/50 p-6">
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-gold-950">
                <MessageSquare className="h-5 w-5 text-accent-600" /> More information needed
              </h2>
              <ClaimReplyForm claimId={claim._id} />
            </section>
          )}
          {service && (
            <section className="card p-6">
              <h2 className="mb-2 font-display text-lg font-semibold text-gold-950">Linked repair</h2>
              <div className="flex items-center justify-between text-sm">
                <span>{service.requestNumber} · {service.requestType}</span>
                <StatusBadge kind="service" status={service.status} />
              </div>
              <Link href="/dashboard/services" className="mt-3 inline-block text-sm font-semibold text-accent-600 hover:underline">View service requests</Link>
            </section>
          )}
        </div>
        <section className="card h-fit p-6">
          <h2 className="mb-4 font-display text-lg font-semibold text-gold-950">Progress</h2>
          <Timeline items={claim.history} kind="claim" />
        </section>
      </div>
    </div>
  );
}
