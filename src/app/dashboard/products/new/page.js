import { requirePageUser } from "@/lib/permissions";
import PageHeader from "@/components/PageHeader";
import ProductForm from "@/components/forms/ProductForm";

export const metadata = { title: "Register product" };

export default async function NewProductPage() {
  await requirePageUser(["customer"]);
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow="Products" title="Register a product" description="We'll create a digital warranty card as soon as you save." />
      <ProductForm />
    </div>
  );
}
