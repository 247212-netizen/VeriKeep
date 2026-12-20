import { CLAIM_STATUS, SERVICE_STATUS, WARRANTY_STATUS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const TONES = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  amber: "bg-amber-50 text-amber-800 ring-amber-600/25",
  red: "bg-red-50 text-red-700 ring-red-600/20",
  blue: "bg-sky-50 text-sky-700 ring-sky-600/20",
  orange: "bg-accent-50 text-accent-700 ring-accent-600/25",
  slate: "bg-stone-100 text-stone-600 ring-stone-500/20",
};
const DOTS = {
  green: "bg-emerald-500",
  amber: "bg-amber-500",
  red: "bg-red-500",
  blue: "bg-sky-500",
  orange: "bg-accent-500",
  slate: "bg-stone-400",
};
const MAPS = { warranty: WARRANTY_STATUS, claim: CLAIM_STATUS, service: SERVICE_STATUS };

export default function StatusBadge({ kind = "warranty", status, className }) {
  const meta = MAPS[kind]?.[status] ?? { label: status ?? "Unknown", tone: "slate" };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        TONES[meta.tone],
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", DOTS[meta.tone])} />
      {meta.label}
    </span>
  );
}
