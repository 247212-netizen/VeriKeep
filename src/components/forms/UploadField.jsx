"use client";
import { useState } from "react";
import { Paperclip, Upload } from "lucide-react";
import { apiFetch } from "@/lib/client";

/**
 * Lets the user paste a link to a receipt/photo, or upload one when file storage is configured.
 */
export default function UploadField({ id, name, value, onChange, placeholder = "https://… link to receipt or photo" }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function upload(file) {
    setErr("");
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) return setErr("Files must be 4 MB or smaller.");
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const data = await apiFetch("/api/uploads", { method: "POST", body: fd });
      onChange(data.url, data.name);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Paperclip className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-500" />
          <input id={id} name={name} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="input pl-9" />
        </div>
        <label className="btn-outline cursor-pointer">
          <Upload className="h-4 w-4" />
          <span className="hidden sm:inline">{busy ? "Uploading…" : "Upload"}</span>
          <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} disabled={busy} />
        </label>
      </div>
      {err && <p className="field-error">{err}</p>}
    </div>
  );
}
