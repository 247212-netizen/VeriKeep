import Link from "next/link";
import { Cpu, Headphones, Laptop, Package, Refrigerator, Smartphone, Sofa, Car, CookingPot } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatDate } from "@/lib/utils";

const CATEGORY_ICONS = {
  Electronics: Cpu,
  "Home Appliance": Refrigerator,
  "Mobile & Tablet": Smartphone,
  "Computer & Laptop": Laptop,
  Audio: Headphones,
  Kitchen: CookingPot,
  Automotive: Car,
  Furniture: Sofa,
};

export function CategoryIcon({ category, className = "h-5 w-5" }) {
  const Icon = CATEGORY_ICONS[category] ?? Package;
  return <Icon className={className} />;
}

export default function ProductCard({ product, href }) {
  const w = product.warranty;
  return (
    <Link href={href ?? `/dashboard/products/${product._id}`} className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gold-100 text-gold-700 group-hover:bg-gold-200">
          <CategoryIcon category={product.category} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-gold-950">{product.productName}</p>
          <p className="truncate text-sm text-muted">
            {product.brand} · {product.model}
          </p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        {w ? <StatusBadge status={w.status} /> : <span className="text-xs text-muted">No warranty</span>}
        {w && <span className="text-xs text-muted">Until {formatDate(w.endDate)}</span>}
      </div>
      {w && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-gold-100">
          <div
            className={`h-full rounded-full ${w.status === "expired" ? "bg-red-400" : w.status === "expiring_soon" ? "bg-accent-500" : "bg-gold-500"}`}
            style={{ width: `${Math.round(w.progress)}%` }}
          />
        </div>
      )}
    </Link>
  );
}
