"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, CalendarPlus, Save, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/client";
import Alert from "@/components/Alert";
import Field from "@/components/Field";

export default function WarrantyAdminPanel({ warranty }) {
  const router = useRouter();
  const [state, setState] = useState({});
  const [busy, setBusy] = useState(false);

  async function call(url, method, body, ok) {
    setBusy(true);
    setState({});
    try {
      await apiFetch(url, { method, body });
      setState({ ok });
      router.refresh();
    } catch (err) {
      setState({ error: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <Alert tone="success">{state.ok}</Alert>
      <Alert>{state.error}</Alert>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy || warranty.verification === "verified"} className="btn-gold" onClick={() => call(`/api/admin/warranties/${warranty._id}`, "PATCH", { verification: "verified" }, "Warranty verified.")}>
          <BadgeCheck className="h-4 w-4" /> Verify
        </button>
        <button type="button" disabled={busy || warranty.verification === "rejected"} className="btn-danger" onClick={() => call(`/api/admin/warranties/${warranty._id}`, "PATCH", { verification: "rejected" }, "Warranty marked as rejected.")}>
          <XCircle className="h-4 w-4" /> Reject
        </button>
      </div>

      <form
        className="space-y-3 border-t border-gold-100 pt-5"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = Object.fromEntries(new FormData(e.currentTarget));
          call(`/api/admin/warranties/${warranty._id}`, "PATCH", fd, "Warranty dates and terms updated.");
        }}
      >
        <p className="text-sm font-semibold text-gold-900">Correct dates & terms</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Start" name="startDate"><input id="startDate" name="startDate" type="date" defaultValue={warranty.startDate.slice(0, 10)} className="input" /></Field>
          <Field label="End" name="endDate"><input id="endDate" name="endDate" type="date" defaultValue={warranty.endDate.slice(0, 10)} className="input" /></Field>
        </div>
        <Field label="Terms" name="terms"><textarea id="terms" name="terms" rows={3} defaultValue={warranty.terms} className="input" /></Field>
        <Field label="Coverage notes" name="coverageNotes"><textarea id="coverageNotes" name="coverageNotes" rows={2} defaultValue={warranty.coverageNotes} className="input" /></Field>
        <button className="btn-outline" disabled={busy}><Save className="h-4 w-4" /> Save</button>
      </form>

      <form
        className="space-y-3 border-t border-gold-100 pt-5"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = Object.fromEntries(new FormData(e.currentTarget));
          call(`/api/admin/warranties/${warranty._id}/extend`, "POST", fd, "Extended warranty added.");
        }}
      >
        <p className="text-sm font-semibold text-gold-900">Add extended warranty</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Months" name="months">
            <select id="months" name="months" defaultValue="12" className="input">
              {[6, 12, 24, 36].map((m) => <option key={m} value={m}>{m} months</option>)}
            </select>
          </Field>
          <Field label="Provider" name="provider"><input id="provider" name="provider" className="input" placeholder="Optional" /></Field>
        </div>
        <button className="btn-primary" disabled={busy}><CalendarPlus className="h-4 w-4" /> Add extension</button>
      </form>
    </div>
  );
}
