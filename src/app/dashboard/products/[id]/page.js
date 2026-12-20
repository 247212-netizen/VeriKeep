import Link from "next/link";
import { notFound } from "next/navigation";
import { ClipboardList, Pencil, ShieldCheck, Wrench, ExternalLink } from "lucide-react";
import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { getProduct } from "@/services/productService";
import { formatDate, formatMoney, serialize } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import InfoList from "@/components/InfoList";
import ProductForm from "@/components/forms/ProductForm";
import DeleteProductButton from "@/components/DeleteProductButton";
import { CategoryIcon } from "@/components/ProductCard";

export default async function ProductDetailPage({ params, searchParams }) {
  const user = await requirePageUser(["customer"]);
  const { id } = await params;
  const { edit } = await searchParams;
  await connectDB();
  let data;
  try {
    data = serialize(await getProduct(user, id));
  } catch {
    notFound();
  }
  const { product, warranty, warranties, claims, services } = data;

  if (edit) {
    return (
      <div className="mx-auto max-w-3xl">
        <PageHeader eyebrow="Edit product" title={product.productName} />
        <ProductForm product={product} />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={product.category}
        title={product.productName}
        description={`${product.brand} · ${product.model}`}
        actions={
          <>
            <Link href={`?edit=1`} className="btn-outline"><Pencil className="h-4 w-4" /> Edit</Link>
            <DeleteProductButton id={product._id} />
            <Link href={`/dashboard/services?new=1&productId=${product._id}`} className="btn-outline"><Wrench className="h-4 w-4" /> Request service</Link>
            <Link href={`/dashboard/claims/new?productId=${product._id}`} className="btn-primary"><ClipboardList className="h-4 w-4" /> Submit claim</Link>
          </>
        }
      />
      {product.isArchived && <p className="mb-4 rounded-xl bg-stone-100 px-4 py-2 text-sm text-stone-600">This product is archived.</p>}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-6 lg:col-span-2">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-gold-100 text-gold-700">
              <CategoryIcon category={product.category} />
            </span>
            <h2 className="font-display text-lg font-semibold text-gold-950">Product & purchase</h2>
          </div>
          <InfoList
            items={[
              ["Serial number", <span key="s" className="font-mono">{product.serialNumber}</span>],
              ["Purchase date", formatDate(product.purchaseDate)],
              ["Seller", product.seller],
              ["Price", formatMoney(product.purchasePrice)],
              ["Registered", formatDate(product.createdAt)],
              [
                "Invoice",
                product.invoiceUrl ? (
                  <a key="i" href={product.invoiceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent-600 hover:underline">
                    View receipt <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  "Not attached"
                ),
              ],
              ["Notes", product.notes],
            ]}
          />
        </section>
        <section className="card p-6">
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-gold-950">
            <ShieldCheck className="h-5 w-5 text-gold-600" /> Warranty
          </h2>
          {warranty ? (
            <>
              <StatusBadge status={warranty.status} />
              <p className="mt-3 text-sm text-muted">
                {formatDate(warranty.startDate)} – {formatDate(warranty.endDate)}
              </p>
              <p className="mt-1 text-sm font-semibold text-gold-900">{warranty.daysRemaining} days remaining</p>
              <div className="mt-3 h-2 rounded-full bg-gold-100">
                <div className="h-2 rounded-full bg-gold-500" style={{ width: `${warranty.progress}%` }} />
              </div>
              <Link href={`/dashboard/warranties/${warranty._id}`} className="btn-gold mt-5 w-full">Open warranty card</Link>
            </>
          ) : (
            <p className="text-sm text-muted">No warranty record.</p>
          )}
          {warranties.length > 1 && (
            <ul className="mt-4 space-y-2 border-t border-gold-100 pt-4 text-sm">
              {warranties.map((w) => (
                <li key={w._id} className="flex items-center justify-between">
                  <Link href={`/dashboard/warranties/${w._id}`} className="capitalize hover:text-accent-600">{w.type} · {formatDate(w.endDate)}</Link>
                  <StatusBadge status={w.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="mb-3 font-display text-lg font-semibold text-gold-950">Claims</h2>
          {claims.length ? (
            <ul className="divide-y divide-gold-100">
              {claims.map((c) => (
                <li key={c._id}>
                  <Link href={`/dashboard/claims/${c._id}`} className="flex items-center justify-between py-2.5 text-sm hover:opacity-80">
                    <span>{c.claimNumber} · {c.claimType}</span>
                    <StatusBadge kind="claim" status={c.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">No claims for this product.</p>}
        </section>
        <section className="card p-6">
          <h2 className="mb-3 font-display text-lg font-semibold text-gold-950">Service history</h2>
          {services.length ? (
            <ul className="divide-y divide-gold-100">
              {services.map((s) => (
                <li key={s._id} className="flex items-center justify-between py-2.5 text-sm">
                  <span>{s.requestNumber} · {s.requestType}</span>
                  <StatusBadge kind="service" status={s.status} />
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">No service requests yet.</p>}
        </section>
      </div>
    </>
  );
}
