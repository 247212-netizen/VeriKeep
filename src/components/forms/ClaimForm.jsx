"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Plus, Send, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { claimSchema } from "@/validations/claim";
import { CLAIM_TYPES } from "@/lib/constants";
import Field from "@/components/Field";
import Alert from "@/components/Alert";
import StatusBadge from "@/components/StatusBadge";
import UploadField from "./UploadField";

const CLAIMABLE = ["active", "expiring_soon", "pending_verification"];

export default function ClaimForm({ products, defaultProductId }) {
  const router = useRouter();
  const [productId, setProductId] = useState(defaultProductId ?? "");
  const [attachments, setAttachments] = useState([]);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const selected = useMemo(() => products.find((p) => p._id === productId), [products, productId]);
  const blocked = selected && !CLAIMABLE.includes(selected.warranty?.status);

  async function onSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const values = {
      productId,
      claimType: fd.get("claimType"),
      issueDescription: fd.get("issueDescription"),
      attachments: attachments.filter((a) => a.url).map((a, i) => ({ name: a.name || `Attachment ${i + 1}`, url: a.url })),
    };
    const parsed = claimSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(z.flattenError(parsed.error).fieldErrors);
      setMessage("Please check the highlighted fields.");
      return;
    }
    setErrors({});
    setMessage("");
    setPending(true);
    try {
      const claim = await apiFetch("/api/claims", { method: "POST", body: values });
      router.push(`/dashboard/claims/${claim._id}?new=1`);
      router.refresh();
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-5 p-6">
      <Alert>{message}</Alert>
      <Field label="Product" name="productId" error={errors.productId} required>
        <select id="productId" value={productId} onChange={(e) => setProductId(e.target.value)} className="input">
          <option value="">Select a registered product</option>
          {products.map((p) => (
            <option key={p._id} value={p._id}>
              {p.productName} · {p.brand} {p.model} ({p.serialNumber})
            </option>
          ))}
        </select>
      </Field>
      {selected && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-gold-50 px-4 py-3 text-sm">
          <span className="text-gold-800">Warranty status:</span>
          <StatusBadge status={selected.warranty?.status} />
          {blocked && <span className="text-red-700">This product is not eligible for a warranty claim right now.</span>}
          {selected.warranty?.status === "pending_verification" && (
            <span className="text-gold-800">Claims on unverified warranties are reviewed manually.</span>
          )}
        </div>
      )}
      <Field label="Claim type" name="claimType" error={errors.claimType} required>
        <select id="claimType" name="claimType" defaultValue="" className="input">
          <option value="" disabled>Choose the closest reason</option>
          {CLAIM_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </Field>
      <Field label="Describe the issue" name="issueDescription" error={errors.issueDescription} required hint="When did it start, what happens, and what have you tried?">
        <textarea id="issueDescription" name="issueDescription" rows={5} className="input" placeholder="The left speaker stopped working after two weeks of normal use…" />
      </Field>

      <div>
        <p className="label">Supporting evidence</p>
        <p className="mb-3 text-xs text-muted">Photos, videos or the invoice (up to 5). Upload a file or paste a link.</p>
        <div className="space-y-2">
          {attachments.map((a, i) => (
            <div key={i} className="flex gap-2">
              <div className="flex-1">
                <UploadField
                  id={`att-${i}`}
                  value={a.url}
                  onChange={(url, name) => setAttachments((list) => list.map((x, j) => (j === i ? { url, name: name ?? x.name } : x)))}
                />
              </div>
              <button type="button" className="btn-ghost px-3" aria-label="Remove attachment" onClick={() => setAttachments((l) => l.filter((_, j) => j !== i))}>
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          {errors.attachments && <p className="field-error">Check the attachment links.</p>}
          {attachments.length < 5 && (
            <button type="button" className="btn-outline" onClick={() => setAttachments((l) => [...l, { url: "", name: "" }])}>
              <Plus className="h-4 w-4" /> Add attachment
            </button>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-gold-100 pt-5">
        <button type="button" className="btn-ghost" onClick={() => router.back()}>Cancel</button>
        <button type="submit" disabled={pending || blocked} className="btn-primary">
          <Send className="h-4 w-4" /> {pending ? "Submitting…" : "Submit claim"}
        </button>
      </div>
    </form>
  );
}
