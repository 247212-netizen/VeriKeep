import { formatDate } from "@/lib/utils";
import StatusBadge from "./StatusBadge";

export default function Timeline({ items, kind }) {
  return (
    <ol className="relative space-y-5 border-l-2 border-gold-200 pl-5">
      {items.map((h, i) => (
        <li key={i} className="relative">
          <span className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full ring-4 ring-cream-50 ${i === items.length - 1 ? "bg-accent-500" : "bg-gold-400"}`} />
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge kind={kind} status={h.status} />
            <span className="text-xs text-muted">{formatDate(h.at, "dd MMM yyyy, HH:mm")}</span>
            {h.byRole && <span className="text-xs capitalize text-muted">· {h.byRole === "admin" ? "VeriKeep team" : "You"}</span>}
          </div>
          {h.note && <p className="mt-1 text-sm text-ink">{h.note}</p>}
        </li>
      ))}
    </ol>
  );
}
