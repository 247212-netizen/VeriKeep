"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Send } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { serviceSchema } from "@/validations/service";
import { SERVICE_TYPES } from "@/lib/constants";
import Field from "@/components/Field";
import Alert from "@/components/Alert";

export default function ServiceForm({ products, defaultProductId, onDone }) {
  const router = useRouter();
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    if (!values.preferredDate) delete values.preferredDate;
    const parsed = serviceSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(z.flattenError(parsed.error).fieldErrors);
      return;
    }
    setErrors({});
    setMessage("");
    setPending(true);
    try {
      await apiFetch("/api/services", { method: "POST", body: values });
      onDone?.();
      router.replace("/dashboard/services?created=1");
      router.refresh();
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Alert>{message}</Alert>
      <Field label="Product" name="productId" error={errors.productId} required>
        <select id="productId" name="productId" defaultValue={defaultProductId ?? ""} className="input">
          <option value="">Select a product</option>
          {products.map((p) => <option key={p._id} value={p._id}>{p.productName} · {p.brand} {p.model}</option>)}
        </select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Request type" name="requestType" error={errors.requestType} required>
          <select id="requestType" name="requestType" defaultValue="Repair" className="input">
            {SERVICE_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Preferred date" name="preferredDate" error={errors.preferredDate}>
          <input id="preferredDate" name="preferredDate" type="date" min={new Date().toISOString().slice(0, 10)} className="input" />
        </Field>
      </div>
      <Field label="Describe the problem" name="description" error={errors.description} required>
        <textarea id="description" name="description" rows={4} className="input" />
      </Field>
      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={pending}>
          <Send className="h-4 w-4" /> {pending ? "Sending…" : "Send request"}
        </button>
      </div>
    </form>
  );
}
