import Link from "next/link";
import { cn } from "@/lib/utils";

export default function StatCard({ label, value, icon: Icon, hint, href, highlight = false }) {
  const body = (
    <div
      className={cn(
        "card flex items-start justify-between gap-3 p-5 transition",
        href && "hover:-translate-y-0.5 hover:shadow-md",
        highlight && "border-accent-400/60 bg-gradient-to-br from-cream-50 to-accent-50"
      )}
    >
      <div>
        <p className="text-sm font-medium text-muted">{label}</p>
        <p className="mt-2 font-display text-3xl font-bold text-gold-950">{value}</p>
        {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      </div>
      {Icon && (
        <span
          className={cn(
            "grid h-11 w-11 shrink-0 place-items-center rounded-xl",
            highlight ? "bg-accent-500 text-white" : "bg-gold-100 text-gold-700"
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
      )}
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}
