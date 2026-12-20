"use client";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export default function Modal({ open, onClose, title, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="m-auto w-[min(92vw,560px)] rounded-2xl border border-gold-200 bg-cream-50 p-0 text-ink shadow-xl backdrop:bg-gold-950/40"
    >
      <div className="flex items-center justify-between border-b border-gold-100 px-5 py-4">
        <h2 className="font-display text-lg font-semibold text-gold-950">{title}</h2>
        <button type="button" onClick={onClose} className="rounded-lg p-1 text-gold-700 hover:bg-gold-50" aria-label="Close">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}
