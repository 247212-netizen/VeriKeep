"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Save } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { productSchema, productUpdateSchema } from "@/validations/product";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import Field from "@/components/Field";
import Alert from "@/components/Alert";
import UploadField from "./UploadField";

const today = () => new Date().toISOString().slice(0, 10);

export default function ProductForm({ product }) {
  const router = useRouter();
  const editing = !!product;
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [invoiceUrl, setInvoiceUrl] = useState(product?.invoiceUrl ?? "");

  async function onSubmit(e) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    values.invoiceUrl = invoiceUrl;
    const schema = editing ? productUpdateSchema : productSchema;
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      setErrors(z.flattenError(parsed.error).fieldErrors);
      setMessage("Please check the highlighted fields.");
      return;
    }
    setErrors({});
    setMessage("");
    setPending(true);
    try {
      if (editing) {
        await apiFetch(`/api/products/${product._id}`, { method: "PUT", body: values });
        router.push(`/dashboard/products/${product._id}`);
      } else {
        const data = await apiFetch("/api/products", { method: "POST", body: values });
        router.push(`/dashboard/warranties/${data.warranty._id}?new=1`);
      }
      router.refresh();
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <Alert>{message}</Alert>
      <section className="card p-6">
        <h2 className="mb-4 font-display text-lg font-semibold text-gold-950">Product details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Product name" name="productName" error={errors.productName} required className="sm:col-span-2">
            <input id="productName" name="productName" defaultValue={product?.productName} className="input" placeholder="Wireless Headphones" />
          </Field>
          <Field label="Brand" name="brand" error={errors.brand} required hint={editing ? "Brand cannot be changed" : undefined}>
            <input id="brand" name="brand" defaultValue={product?.brand} disabled={editing} className="input disabled:bg-cream-200" placeholder="Example Audio" />
          </Field>
          <Field label="Model" name="model" error={errors.model} required>
            <input id="model" name="model" defaultValue={product?.model} className="input" placeholder="X100" />
          </Field>
          <Field label="Serial number" name="serialNumber" error={errors.serialNumber} required hint={editing ? "Serial number cannot be changed" : "Usually on the box or back of the device"}>
            <input id="serialNumber" name="serialNumber" defaultValue={product?.serialNumber} disabled={editing} className="input font-mono uppercase disabled:bg-cream-200" placeholder="SN-123456" />
          </Field>
          <Field label="Category" name="category" error={errors.category}>
            <select id="category" name="category" defaultValue={product?.category ?? "Electronics"} className="input">
              {PRODUCT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="mb-4 font-display text-lg font-semibold text-gold-950">Purchase information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Purchase date" name="purchaseDate" error={errors.purchaseDate} required hint={editing ? "Contact support to correct the purchase date" : undefined}>
            <input id="purchaseDate" name="purchaseDate" type="date" max={today()} disabled={editing} defaultValue={product?.purchaseDate?.slice(0, 10)} className="input disabled:bg-cream-200" />
          </Field>
          <Field label="Seller / store" name="seller" error={errors.seller}>
            <input id="seller" name="seller" defaultValue={product?.seller} className="input" placeholder="ABC Electronics" />
          </Field>
          <Field label="Purchase price (USD)" name="purchasePrice" error={errors.purchasePrice}>
            <input id="purchasePrice" name="purchasePrice" type="number" min="0" step="0.01" defaultValue={product?.purchasePrice} className="input" />
          </Field>
          <Field label="Invoice / receipt" name="invoiceUrl" error={errors.invoiceUrl} hint="Attaching proof of purchase verifies your warranty automatically">
            <UploadField id="invoiceUrl" name="invoiceUrl" value={invoiceUrl} onChange={(url) => setInvoiceUrl(url)} />
          </Field>
          <Field label="Notes" name="notes" error={errors.notes} className="sm:col-span-2">
            <textarea id="notes" name="notes" rows={2} defaultValue={product?.notes} className="input" />
          </Field>
        </div>
      </section>

      {!editing && (
        <section className="card border-gold-300 bg-gold-50/60 p-6">
          <h2 className="mb-4 font-display text-lg font-semibold text-gold-950">Warranty</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Warranty length (months)" name="warrantyMonths" error={errors.warrantyMonths} required>
              <select id="warrantyMonths" name="warrantyMonths" defaultValue="12" className="input">
                {[3, 6, 12, 18, 24, 36, 48, 60].map((m) => <option key={m} value={m}>{m} months</option>)}
              </select>
            </Field>
            <Field label="Warranty provider" name="warrantyProvider" error={errors.warrantyProvider} hint="Defaults to the brand">
              <input id="warrantyProvider" name="warrantyProvider" className="input" />
            </Field>
            <Field label="Coverage notes" name="coverageNotes" error={errors.coverageNotes}>
              <input id="coverageNotes" name="coverageNotes" className="input" placeholder="e.g. Parts & labour" />
            </Field>
          </div>
        </section>
      )}

      <div className="flex justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={() => router.back()}>Cancel</button>
        <button type="submit" disabled={pending} className="btn-primary">
          <Save className="h-4 w-4" /> {pending ? "Saving…" : editing ? "Save changes" : "Register product"}
        </button>
      </div>
    </form>
  );
}
