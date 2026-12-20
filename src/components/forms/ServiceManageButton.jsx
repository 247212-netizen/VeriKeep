"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Settings2, Save } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { SERVICE_STATUS } from "@/lib/constants";
import Modal from "@/components/Modal";
import Alert from "@/components/Alert";
import Field from "@/components/Field";

export default function ServiceManageButton({ request, staff, canAssign }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const closed = ["completed", "cancelled"].includes(request.status);

  async function submit(e) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget));
    const body = { serviceNotes: fd.serviceNotes, scheduledAt: fd.scheduledAt || "" };
    if (fd.status && fd.status !== request.status) body.status = fd.status;
    if (canAssign) body.assignedTo = fd.assignedTo || null;
    setBusy(true);
    setError("");
    try {
      await apiFetch(`/api/services/${request._id}`, { method: "PATCH", body });
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className="btn-gold py-1.5 text-xs" onClick={() => setOpen(true)}>
        <Settings2 className="h-3.5 w-3.5" /> Manage
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={`Request ${request.requestNumber}`}>
        <form onSubmit={submit} className="space-y-4">
          <Alert>{error}</Alert>
          <p className="rounded-xl bg-gold-50 px-3 py-2 text-sm">{request.description}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Status" name="status">
              <select id="status" name="status" defaultValue={request.status} className="input" disabled={closed}>
                {Object.entries(SERVICE_STATUS).map(([v, m]) => <option key={v} value={v}>{m.label}</option>)}
              </select>
            </Field>
            <Field label="Scheduled date" name="scheduledAt">
              <input id="scheduledAt" name="scheduledAt" type="date" defaultValue={request.scheduledAt?.slice(0, 10)} className="input" />
            </Field>
            {canAssign && (
              <Field label="Assigned technician" name="assignedTo" className="sm:col-span-2">
                <select id="assignedTo" name="assignedTo" defaultValue={request.assignedTo?._id ?? ""} className="input">
                  <option value="">Unassigned</option>
                  {staff.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.role})</option>)}
                </select>
              </Field>
            )}
          </div>
          <Field label="Service notes" name="serviceNotes" hint="Visible to the customer">
            <textarea id="serviceNotes" name="serviceNotes" rows={3} defaultValue={request.serviceNotes} className="input" />
          </Field>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn-primary" disabled={busy}><Save className="h-4 w-4" /> {busy ? "Saving…" : "Save"}</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
