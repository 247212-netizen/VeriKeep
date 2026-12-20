import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { listProducts } from "@/services/productService";
import { serialize } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import ClaimForm from "@/components/forms/ClaimForm";
import EmptyState from "@/components/EmptyState";
import { Package } from "lucide-react";

export const metadata = { title: "Submit claim" };

export default async function NewClaimPage({ searchParams }) {
  const user = await requirePageUser(["customer"]);
  const { productId } = await searchParams;
  await connectDB();
  const { items } = await listProducts(user, { limit: 100 });
  const products = serialize(items);
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow="Claims" title="Submit a warranty claim" description="Eligibility is checked against your warranty dates when you submit." />
      {products.length ? (
        <ClaimForm products={products} defaultProductId={products.some((p) => p._id === productId) ? productId : ""} />
      ) : (
        <EmptyState icon={Package} title="Register a product first" description="Claims are made against registered products." actionHref="/dashboard/products/new" actionLabel="Register product" />
      )}
    </div>
  );
}
