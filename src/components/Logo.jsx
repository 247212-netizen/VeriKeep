import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Logo({ href = "/", light = false, className }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-gold-300 via-gold-500 to-gold-700 shadow-sm ring-1 ring-gold-700/30">
        <ShieldCheck className="h-5 w-5 text-cream-50" strokeWidth={2.4} />
      </span>
      <span className={cn("font-display text-xl font-bold tracking-tight", light ? "text-cream-50" : "text-gold-900")}>
        Veri<span className="text-accent-500">Keep</span>
      </span>
    </Link>
  );
}
