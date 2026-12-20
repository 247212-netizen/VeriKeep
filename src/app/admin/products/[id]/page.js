import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { getProduct } from "@/services/productService";
import { formatDate, formatMoney, serialize } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import InfoList from "@/components/InfoList";
import WarrantyAdminPanel from "@/components/forms/WarrantyAdminPanel";
import DeleteProductButton from "@/components/DeleteProductButton";

export default async function AdminProductDetail({ params }) {
  const user = await requirePageUser(["admin"]);
  const { id } = await params;
  await connectDB();
  let data;
  try {
    data = serialize(await getProduct(user, id));
  } catch {
    notFound();
  }
  const { product, warranty, warranties, claims, services } = data;

  return (
    <>
      <PageHeader
        eyebrow="Product record"
        title={product.productName}
        description={`${product.brand} · ${product.model} · owned by ${product.ownerId?.name}`}
        actions={<DeleteProductButton id={product._id} redirectTo="/admin/products" />}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card p-6">
            <h2 className="mb-4 font-display text-lg font-semibold text-gold-950">Product</h2>
            <InfoList
              items={[
                ["Serial", <span key="s" className="font-mono">{product.serialNumber}</span>],
                ["Category", product.category],
                ["Purchase date", formatDate(product.purchaseDate)],
                ["Seller", product.seller],
                ["Price", formatMoney(product.purchasePrice)],
                ["Owner", `${product.ownerId?.name} (${product.ownerId?.email})`],
                ["Invoice", product.invoiceUrl ? <a key="i" href={product.invoiceUrl} target="_blank" rel="noopener noreferrer" className="text-accent-600 hover:underline">View receipt</a> : "Not attached"],
                ["Archived", product.isArchived ? "Yes" : "No"],
              ]}
            />
          </section>
          <section className="card p-6">
            <h2 className="mb-4 font-display text-lg font-semibold text-gold-950">Warranty records</h2>
            <ul className="divide-y divide-gold-100">
              {warranties.map((w) => (
                <li key={w._id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <span>
                    <span className="font-mono text-xs">{w.warrantyCode}</span> · <span className="capitalize">{w.type}</span> · {formatDate(w.startDate)} – {formatDate(w.endDate)}
                    <span className="ml-2 text-xs capitalize text-muted">({w.verification})</span>
                  </span>
                  <StatusBadge status={w.status} />
                </li>
              ))}
            </ul>
          </section>
          <div className="grid gap-6 md:grid-cols-2">
            <section className="card p-6">
              <h2 className="mb-3 font-semibold text-gold-950">Claims</h2>
              {claims.length ? claims.map((c) => (
                <Link key={c._id} href={`/admin/claims/${c._id}`} className="flex items-center justify-between py-1.5 text-sm hover:opacity-80">
                  <span className="font-mono text-xs">{c.claimNumber}</span>
                  <StatusBadge kind="claim" status={c.status} />
                </Link>
              )) : <p className="text-sm text-muted">None</p>}
            </section>
            <section className="card p-6">
              <h2 className="mb-3 font-semibold text-gold-950">Service requests</h2>
              {services.length ? services.map((s) => (
                <div key={s._id} className="flex items-center justify-between py-1.5 text-sm">
                  <span className="font-mono text-xs">{s.requestNumber}</span>
                  <StatusBadge kind="service" status={s.status} />
                </div>
              )) : <p className="text-sm text-muted">None</p>}
            </section>
          </div>
        </div>
        <section className="card h-fit border-gold-300 p-6">
          <h2 className="mb-1 font-display text-lg font-semibold text-gold-950">Manage current warranty</h2>
          {warranty ? (
            <>
              <p className="mb-4 flex items-center gap-2 text-sm text-muted">
                <span className="font-mono text-xs">{warranty.warrantyCode}</span> <StatusBadge status={warranty.status} />
              </p>
              <WarrantyAdminPanel warranty={warranty} />
            </>
          ) : (
            <p className="text-sm text-muted">No warranty record.</p>
          )}
        </section>
      </div>
    </>
  );
}
