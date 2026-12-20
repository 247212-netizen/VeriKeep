"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Gavel } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { CLAIM_STATUS } from "@/lib/constants";
import Alert from "@/components/Alert";
import Field from "@/components/Field";

const NEXT = {
  submitted: ["under_review", "needs_info", "approved", "rejected"],
  under_review: ["needs_info", "approved", "rejected"],
  needs_info: ["under_review", "approved", "rejected"],
  approved: ["resolved"],
  rejected: ["under_review"],
  resolved: [],
};

export default function ClaimReviewForm({ claim, hasService }) {
  const router = useRouter();
  const options = [claim.status, ...NEXT[claim.status]];
  const [status, setStatus] = useState(NEXT[claim.status][0] ?? claim.status);
  const [createService, setCreateService] = useState(!hasService);
  const [state, setState] = useState({});
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setState({});
    try {
      const res = await apiFetch(`/api/admin/claims/${claim._id}`, {
        method: "PATCH",
        body: {
          status,
          customerMessage: fd.get("customerMessage"),
          adminNotes: fd.get("adminNotes"),
          createServiceRequest: status === "approved" && createService,
        },
      });
      setState({ ok: `Saved. Claim is now "${CLAIM_STATUS[res.status].label}".${res.serviceRequestId ? " A repair request was created." : ""}` });
      router.refresh();
    } catch (err) {
      setState({ error: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Alert tone="success">{state.ok}</Alert>
      <Alert>{state.error}</Alert>
      <Field label="Decision / status" name="status">
        <select id="status" value={status} onChange={(e) => setStatus(e.target.value)} className="input" disabled={options.length === 1}>
          {options.map((s) => (
            <option key={s} value={s}>
              {CLAIM_STATUS[s].label}{s === claim.status ? " (current)" : ""}
            </option>
          ))}
        </select>
      </Field>
      {status === "approved" && !hasService && (
        <label className="flex items-center gap-2 rounded-xl bg-gold-50 px-3 py-2.5 text-sm">
          <input type="checkbox" checked={createService} onChange={(e) => setCreateService(e.target.checked)} className="h-4 w-4 accent-accent-600" />
          Create a linked repair request
        </label>
      )}
      <Field label="Message to customer" name="customerMessage" hint={status === "needs_info" ? "Say exactly what you need from the customer" : "Visible to the customer"}>
        <textarea id="customerMessage" name="customerMessage" rows={3} defaultValue={claim.customerMessage} className="input" />
      </Field>
      <Field label="Internal notes" name="adminNotes" hint="Only visible to administrators">
        <textarea id="adminNotes" name="adminNotes" rows={3} defaultValue={claim.adminNotes} className="input" />
      </Field>
      <button className="btn-primary w-full" disabled={busy}>
        <Gavel className="h-4 w-4" /> {busy ? "Saving…" : "Save decision"}
      </button>
    </form>
  );
}
