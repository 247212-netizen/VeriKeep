import Link from "next/link";
import { Package, Plus } from "lucide-react";
import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { listProducts } from "@/services/productService";
import { User } from "@/models";
import { serialize } from "@/lib/utils";
import { PRODUCT_CATEGORIES, WARRANTY_STATUS } from "@/lib/constants";
import PageHeader from "@/components/PageHeader";
import ProductCard from "@/components/ProductCard";
import EmptyState from "@/components/EmptyState";
import FilterBar from "@/components/FilterBar";

export const metadata = { title: "My Products" };

export default async function ProductsPage({ searchParams }) {
  const user = await requirePageUser(["customer"]);
  const sp = await searchParams;
  await connectDB();
  const me = await User.findById(user.id).lean();
  const { items, total } = await listProducts(
    { ...user, reminderDays: me?.preferences?.reminderDays },
    { q: sp.q, category: sp.category, status: sp.status, limit: 100 }
  );
  const products = serialize(items);
  const filtered = sp.q || sp.category || sp.status;

  return (
    <>
      <PageHeader
        eyebrow="Products"
        title="My Products"
        description={`${total} registered product${total === 1 ? "" : "s"}`}
        actions={
          <Link href="/dashboard/products/new" className="btn-primary">
            <Plus className="h-4 w-4" /> Register product
          </Link>
        }
      />
      <FilterBar
        fields={[
          { name: "q", type: "search", label: "Search", placeholder: "Name, brand, model or serial" },
          { name: "category", type: "select", label: "Category", options: PRODUCT_CATEGORIES.map((c) => ({ value: c, label: c })) },
          { name: "status", type: "select", label: "Warranty", options: Object.entries(WARRANTY_STATUS).map(([value, m]) => ({ value, label: m.label })) },
        ]}
      />
      {products.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      ) : filtered ? (
        <EmptyState icon={Package} title="No matching products" description="Try a different search or clear the filters." />
      ) : (
        <EmptyState icon={Package} title="No products yet" description="Register a product to create its digital warranty card." actionHref="/dashboard/products/new" actionLabel="Register product" />
      )}
    </>
  );
}
