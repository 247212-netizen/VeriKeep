import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { adminOverview } from "@/services/statsService";
import { CLAIM_STATUS, SERVICE_STATUS } from "@/lib/constants";
import { serialize } from "@/lib/utils";
import { Claim, AuditLog } from "@/models";
import PageHeader from "@/components/PageHeader";
import ReportExporter from "@/components/ReportExporter";
import PrintButton from "@/components/PrintButton";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Reports" };

export default async function ReportsPage() {
  await requirePageUser(["admin"]);
  await connectDB();
  const [stats, avg, audit] = await Promise.all([
    adminOverview(),
    Claim.aggregate([
      { $match: { reviewedAt: { $exists: true } } },
      { $project: { hours: { $divide: [{ $subtract: ["$reviewedAt", "$submittedAt"] }, 3600000] } } },
      { $group: { _id: null, avg: { $avg: "$hours" } } },
    ]),
    AuditLog.find().populate("actorId", "name").sort({ createdAt: -1 }).limit(15).lean(),
  ]);
  const data = serialize({ stats, audit });
  const totalClaims = Object.values(data.stats.claimsByStatus).reduce((a, b) => a + b, 0);
  const approved = (data.stats.claimsByStatus.approved ?? 0) + (data.stats.claimsByStatus.resolved ?? 0);
  const decided = approved + (data.stats.claimsByStatus.rejected ?? 0);

  return (
    <>
      <PageHeader eyebrow="Administration" title="Reports" description="Summaries and CSV exports of platform records." actions={<PrintButton label="Print summary" />} />
      <section className="card mb-6 p-6 print:hidden">
        <h2 className="mb-4 font-display text-lg font-semibold text-gold-950">Export records</h2>
        <ReportExporter />
      </section>
      <div className="grid gap-6 md:grid-cols-3">
        <Summary label="Claim approval rate" value={decided ? `${Math.round((approved / decided) * 100)}%` : "—"} sub={`${decided} decided claims`} />
        <Summary label="Average time to first review" value={avg[0] ? `${avg[0].avg.toFixed(1)} h` : "—"} sub="From submission to review" />
        <Summary label="Total claims" value={totalClaims} sub={`${data.stats.products} registered products`} />
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Breakdown title="Claims by status" map={data.stats.claimsByStatus} meta={CLAIM_STATUS} />
        <Breakdown title="Service requests by status" map={data.stats.servicesByStatus} meta={SERVICE_STATUS} />
      </div>
      <section className="card mt-6 p-6">
        <h2 className="mb-3 font-display text-lg font-semibold text-gold-950">Recent administrative actions</h2>
        {data.audit.length ? (
          <ul className="divide-y divide-gold-100 text-sm">
            {data.audit.map((a) => (
              <li key={a._id} className="flex justify-between gap-3 py-2">
                <span><span className="font-semibold">{a.actorId?.name}</span> · <span className="font-mono text-xs">{a.action}</span></span>
                <span className="text-xs text-muted">{formatDate(a.createdAt, "dd MMM yyyy, HH:mm")}</span>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-muted">No actions recorded yet.</p>}
      </section>
    </>
  );
}

function Summary({ label, value, sub }) {
  return (
    <div className="card p-6">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold text-gold-950">{value}</p>
      <p className="mt-1 text-xs text-muted">{sub}</p>
    </div>
  );
}

function Breakdown({ title, map, meta }) {
  const total = Object.values(map).reduce((a, b) => a + b, 0) || 1;
  return (
    <section className="card p-6">
      <h2 className="mb-4 font-display text-lg font-semibold text-gold-950">{title}</h2>
      <ul className="space-y-3">
        {Object.entries(meta).map(([k, m]) => {
          const n = map[k] ?? 0;
          return (
            <li key={k}>
              <div className="mb-1 flex justify-between text-sm"><span>{m.label}</span><span className="font-semibold">{n}</span></div>
              <div className="h-2 rounded-full bg-gold-100"><div className="h-2 rounded-full bg-gold-500" style={{ width: `${(n / total) * 100}%` }} /></div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
