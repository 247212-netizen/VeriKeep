"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import Modal from "./Modal";
import ServiceForm from "./forms/ServiceForm";

export default function NewServiceButton({ products, initialOpen = false, defaultProductId }) {
  const router = useRouter();
  const [open, setOpen] = useState(initialOpen);
  const close = () => {
    setOpen(false);
    if (initialOpen) router.replace("/dashboard/services");
  };
  return (
    <>
      <button type="button" className="btn-primary" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" /> New request
      </button>
      <Modal open={open} onClose={close} title="Request repair or maintenance">
        {products.length ? (
          <ServiceForm products={products} defaultProductId={defaultProductId} onDone={() => setOpen(false)} />
        ) : (
          <p className="text-sm text-muted">Register a product first to request service.</p>
        )}
      </Modal>
    </>
  );
}
