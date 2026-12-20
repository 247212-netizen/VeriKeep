"use client";
import { Printer } from "lucide-react";

export default function PrintButton({ label = "Print / Save PDF" }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn-outline print:hidden">
      <Printer className="h-4 w-4" /> {label}
    </button>
  );
}
