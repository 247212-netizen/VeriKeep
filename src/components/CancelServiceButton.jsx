"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/client";

export default function CancelServiceButton({ id }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <span className="inline-flex flex-col items-end">
      <button
        type="button"
        disabled={busy}
        className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-50"
        onClick={async () => {
          setBusy(true);
          try {
            await apiFetch(`/api/services/${id}`, { method: "PATCH", body: { status: "cancelled" } });
            router.refresh();
          } catch (e) {
            setError(e.message);
            setBusy(false);
          }
        }}
      >
        {busy ? "Cancelling…" : "Cancel request"}
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </span>
  );
}
