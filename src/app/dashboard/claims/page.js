import Link from "next/link";
import { ClipboardList, Plus } from "lucide-react";
import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { Claim } from "@/models";
import { CLAIM_STATUS, CLAIM_STATUSES } from "@/lib/constants";
import { formatDate, serialize } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import FilterBar from "@/components/FilterBar";
import EmptyState from "@/components/EmptyState";

export const metadata = { title: "Claims" };

export default async function ClaimsPage({ searchParams }) {
  const user = await requirePageUser(["customer"]);
  const { status } = await searchParams;
  await connectDB();
  const filter = { ownerId: user.id };
  if (CLAIM_STATUSES.includes(status)) filter.status = status;
  const total = await Claim.countDocuments({ ownerId: user.id });
  const claims = serialize(
    await Claim.find(filter).select({ adminNotes: 0 }).populate("productId", "productName brand model").sort({ submittedAt: -1 }).lean()
  );

  return (
    <>
      <PageHeader
        eyebrow="Claims"
        title="Warranty Claims"
        description="Track every claim from submission to resolution."
        actions={<Link href="/dashboard/claims/new" className="btn-primary"><Plus className="h-4 w-4" /> New claim</Link>}
      />
      {total === 0 ? (
        <EmptyState icon={ClipboardList} title="No claims yet" description="If a registered product develops a fault, submit a claim here." actionHref="/dashboard/claims/new" actionLabel="Submit a claim" />
      ) : (
        <>
          <FilterBar fields={[{ name: "status", type: "select", label: "Status", options: Object.entries(CLAIM_STATUS).map(([value, m]) => ({ value, label: m.label })) }]} />
          <DataTable
            rows={claims}
            empty="No claims with this status."
            columns={[
              { key: "no", label: "Claim #", render: (c) => <Link href={`/dashboard/claims/${c._id}`} className="font-mono text-xs font-semibold text-accent-600 hover:underline">{c.claimNumber}</Link> },
              { key: "product", label: "Product", render: (c) => c.productId?.productName },
              { key: "type", label: "Type", render: (c) => c.claimType, hideOnMobile: true },
              { key: "date", label: "Submitted", render: (c) => formatDate(c.submittedAt) },
              { key: "status", label: "Status", render: (c) => <StatusBadge kind="claim" status={c.status} /> },
            ]}
          />
        </>
      )}
    </>
  );
}
