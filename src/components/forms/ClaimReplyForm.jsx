"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { apiFetch } from "@/lib/client";
import Alert from "@/components/Alert";
import UploadField from "./UploadField";

export default function ClaimReplyForm({ claimId }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await apiFetch(`/api/claims/${claimId}/reply`, {
        method: "POST",
        body: { message, attachments: url ? [{ name: "Additional evidence", url }] : [] },
      });
      router.refresh();
    } catch (err) {
      setError(err.errors?.message?.[0] || err.message);
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <Alert>{error}</Alert>
      <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} className="input" placeholder="Add the information requested…" aria-label="Your reply" />
      <UploadField value={url} onChange={setUrl} />
      <button className="btn-primary" disabled={busy}><Send className="h-4 w-4" /> {busy ? "Sending…" : "Send reply"}</button>
    </form>
  );
}
