import Link from "next/link";
import { Download } from "lucide-react";
import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { listProducts } from "@/services/productService";
import { formatDate, serialize } from "@/lib/utils";
import { PRODUCT_CATEGORIES, WARRANTY_STATUS } from "@/lib/constants";
import PageHeader from "@/components/PageHeader";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import FilterBar from "@/components/FilterBar";

export const metadata = { title: "Products & warranties" };

export default async function AdminProductsPage({ searchParams }) {
  const user = await requirePageUser(["admin"]);
  const sp = await searchParams;
  await connectDB();
  const page = Math.max(1, Number(sp.page) || 1);
  const result = await listProducts(user, { q: sp.q, category: sp.category, status: sp.status, page, limit: 50 });
  let rows = result.items;
  if (sp.verification) rows = rows.filter((r) => r.warranty?.verification === sp.verification);
  rows = serialize(rows);
  const qs = (p) => {
    const n = new URLSearchParams(Object.entries(sp).filter(([, v]) => v));
    n.set("page", p);
    return `?${n}`;
  };

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Products & warranties"
        description={`${result.total} registered product${result.total === 1 ? "" : "s"}`}
        actions={
          <>
            <a href="/api/admin/export?type=products" className="btn-outline"><Download className="h-4 w-4" /> Products CSV</a>
            <a href="/api/admin/export?type=warranties" className="btn-outline"><Download className="h-4 w-4" /> Warranties CSV</a>
          </>
        }
      />
      <FilterBar
        fields={[
          { name: "q", type: "search", label: "Search", placeholder: "Product, brand, model, serial, seller" },
          { name: "category", type: "select", label: "Category", options: PRODUCT_CATEGORIES.map((c) => ({ value: c, label: c })) },
          { name: "status", type: "select", label: "Warranty", options: Object.entries(WARRANTY_STATUS).map(([value, m]) => ({ value, label: m.label })) },
          { name: "verification", type: "select", label: "Verification", options: [{ value: "pending", label: "Pending" }, { value: "verified", label: "Verified" }, { value: "rejected", label: "Rejected" }] },
        ]}
      />
      <DataTable
        rows={rows}
        columns={[
          { key: "p", label: "Product", render: (r) => <Link href={`/admin/products/${r._id}`} className="font-semibold text-gold-950 hover:text-accent-600">{r.productName}<span className="block text-xs font-normal text-muted">{r.brand} · {r.model}</span></Link> },
          { key: "s", label: "Serial", render: (r) => <span className="font-mono text-xs">{r.serialNumber}</span> },
          { key: "o", label: "Owner", render: (r) => r.ownerId?.name, hideOnMobile: true },
          { key: "d", label: "Purchased", render: (r) => formatDate(r.purchaseDate), hideOnMobile: true },
          { key: "e", label: "Expires", render: (r) => formatDate(r.warranty?.endDate) },
          { key: "v", label: "Verification", render: (r) => <span className={`text-xs font-semibold capitalize ${r.warranty?.verification === "pending" ? "text-accent-600" : "text-gold-800"}`}>{r.warranty?.verification ?? "—"}</span> },
          { key: "st", label: "Status", render: (r) => (r.warranty ? <StatusBadge status={r.warranty.status} /> : "—") },
        ]}
      />
      {result.pages > 1 && (
        <nav className="mt-5 flex items-center justify-center gap-2 text-sm" aria-label="Pagination">
          {page > 1 && <Link className="btn-outline" href={qs(page - 1)}>Previous</Link>}
          <span className="px-3 text-muted">Page {page} of {result.pages}</span>
          {page < result.pages && <Link className="btn-outline" href={qs(page + 1)}>Next</Link>}
        </nav>
      )}
    </>
  );
}
