"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/client";
import Modal from "./Modal";
import Alert from "./Alert";

export default function DeleteProductButton({ id, redirectTo = "/dashboard/products" }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    setError("");
    try {
      await apiFetch(`/api/products/${id}`, { method: "DELETE" });
      router.push(redirectTo);
      router.refresh();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return (
    <>
      <button type="button" className="btn-danger" onClick={() => setOpen(true)}>
        <Trash2 className="h-4 w-4" /> Remove
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Remove this product?">
        <p className="text-sm text-muted">
          The product and its warranty card will be removed from your account. Products with claim or service history are
          archived instead so the records stay intact.
        </p>
        <Alert className="mt-3">{error}</Alert>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
          <button type="button" className="btn bg-red-600 text-white hover:bg-red-700" onClick={remove} disabled={busy}>
            {busy ? "Removing…" : "Remove product"}
          </button>
        </div>
      </Modal>
    </>
  );
}
