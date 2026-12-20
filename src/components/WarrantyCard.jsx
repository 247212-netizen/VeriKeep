import { ShieldCheck } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatDate } from "@/lib/utils";

/** The digital warranty card. Server component; `qr` is a data-URL PNG. */
export default function WarrantyCard({ warranty, product, qr, ownerName }) {
  const barColor = warranty.status === "expired" ? "bg-red-400" : warranty.status === "expiring_soon" ? "bg-accent-500" : "bg-gold-300";
  return (
    <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-gold-700 via-gold-800 to-gold-950 p-6 text-cream-50 shadow-xl sm:p-8 print:shadow-none">
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gold-400/20" />
      <div className="pointer-events-none absolute -bottom-24 left-10 h-48 w-48 rounded-full bg-gold-500/10" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-200">
            VeriKeep · {warranty.type === "extended" ? "Extended" : "Digital"} Warranty
          </p>
          <h2 className="mt-4 font-display text-2xl font-bold sm:text-3xl">{product.productName}</h2>
          <p className="text-sm text-gold-200">{product.brand} · {product.model}</p>
        </div>
        <ShieldCheck className="h-8 w-8 shrink-0 text-gold-300" />
      </div>

      <div className="relative mt-6 grid gap-6 sm:grid-cols-[1fr_auto]">
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
          <Item label="Serial number" value={<span className="font-mono">{product.serialNumber}</span>} />
          <Item label="Warranty code" value={<span className="font-mono">{warranty.warrantyCode}</span>} />
          <Item label="Valid from" value={formatDate(warranty.startDate)} />
          <Item label="Valid until" value={formatDate(warranty.endDate)} />
          <Item label="Provider" value={warranty.provider} />
          {ownerName && <Item label="Registered to" value={ownerName} />}
        </div>
        {qr && (
          <div className="flex flex-col items-center gap-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt={`QR code to verify warranty ${warranty.warrantyCode}`} className="h-28 w-28 rounded-xl bg-cream-50 p-1.5" />
            <span className="text-[10px] uppercase tracking-wider text-gold-200">Scan to verify</span>
          </div>
        )}
      </div>

      <div className="relative mt-6">
        <div className="mb-1.5 flex justify-between text-xs text-gold-200">
          <span>{warranty.daysRemaining} days remaining</span>
          <span>{Math.round(warranty.progress)}% of coverage used</span>
        </div>
        <div className="h-2 rounded-full bg-cream-50/15">
          <div className={`h-2 rounded-full ${barColor}`} style={{ width: `${warranty.progress}%` }} />
        </div>
      </div>
      <div className="relative mt-5 flex items-center justify-between">
        <StatusBadge status={warranty.status} className="bg-cream-50 ring-0" />
        <span className="text-xs text-gold-200">{warranty.durationMonths} month coverage</span>
      </div>
    </div>
  );
}

function Item({ label, value }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wider text-gold-300">{label}</p>
      <p className="mt-0.5 font-medium">{value || "—"}</p>
    </div>
  );
}
