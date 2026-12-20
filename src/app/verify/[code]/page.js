import Link from "next/link";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { connectDB } from "@/lib/mongodb";
import { getPublicWarranty } from "@/services/verifyService";
import { formatDate } from "@/lib/utils";
import Logo from "@/components/Logo";
import StatusBadge from "@/components/StatusBadge";

export const metadata = { title: "Verify warranty", robots: { index: false } };

export default async function VerifyPage({ params }) {
  const { code } = await params;
  await connectDB();
  const w = await getPublicWarranty(code);
  const valid = w && ["active", "expiring_soon"].includes(w.status);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <Logo className="mb-8" />
      <div className="card w-full max-w-md p-8 text-center">
        {w ? (
          <>
            <span className={`mx-auto grid h-16 w-16 place-items-center rounded-2xl ${valid ? "bg-emerald-50 text-emerald-600" : "bg-gold-100 text-gold-700"}`}>
              {valid ? <ShieldCheck className="h-8 w-8" /> : <ShieldAlert className="h-8 w-8" />}
            </span>
            <h1 className="mt-4 font-display text-2xl font-bold text-gold-950">{valid ? "Valid warranty" : "Warranty found"}</h1>
            <p className="mt-1 font-mono text-sm text-gold-700">{w.warrantyCode}</p>
            <div className="mt-4 flex justify-center"><StatusBadge status={w.status} /></div>
            <dl className="mt-6 space-y-3 text-left text-sm">
              {[
                ["Product", w.product.productName],
                ["Brand / model", `${w.product.brand} ${w.product.model}`],
                ["Serial", w.product.serialNumber],
                ["Type", w.type === "extended" ? "Extended warranty" : "Standard warranty"],
                ["Valid", `${formatDate(w.startDate)} – ${formatDate(w.endDate)}`],
                ["Provider", w.provider],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 border-b border-gold-100 pb-2">
                  <dt className="text-gold-700">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-xs text-muted">Owner details are private and never shown on this page.</p>
          </>
        ) : (
          <>
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-red-50 text-red-600"><ShieldAlert className="h-8 w-8" /></span>
            <h1 className="mt-4 font-display text-2xl font-bold text-gold-950">No warranty found</h1>
            <p className="mt-2 text-sm text-muted">The code <span className="font-mono">{code}</span> does not match any VeriKeep warranty.</p>
          </>
        )}
        <Link href="/" className="btn-outline mt-6">Visit VeriKeep</Link>
      </div>
    </div>
  );
}
