"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import { CLAIM_STATUS, SERVICE_STATUS, WARRANTY_STATUS } from "@/lib/constants";

const STATUS_OPTIONS = { claims: CLAIM_STATUS, services: SERVICE_STATUS, warranties: WARRANTY_STATUS, products: null };
const LABELS = { claims: "Warranty claims", services: "Service requests", warranties: "Warranties", products: "Products" };

export default function ReportExporter() {
  const [type, setType] = useState("claims");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const qs = new URLSearchParams({ type, ...(status ? { status } : {}), ...(from ? { from } : {}), ...(to ? { to } : {}) });
  const statuses = STATUS_OPTIONS[type];

  return (
    <div className="grid gap-4 md:grid-cols-5 md:items-end">
      <div>
        <label htmlFor="r-type" className="label">Records</label>
        <select id="r-type" value={type} onChange={(e) => { setType(e.target.value); setStatus(""); }} className="input">
          {Object.entries(LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="r-status" className="label">Status</label>
        <select id="r-status" value={status} onChange={(e) => setStatus(e.target.value)} disabled={!statuses} className="input">
          <option value="">All</option>
          {statuses && Object.entries(statuses).map(([v, m]) => <option key={v} value={v}>{m.label}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="r-from" className="label">From</label>
        <input id="r-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input" />
      </div>
      <div>
        <label htmlFor="r-to" className="label">To</label>
        <input id="r-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input" />
      </div>
      <a href={`/api/admin/export?${qs}`} className="btn-primary"><Download className="h-4 w-4" /> Download CSV</a>
    </div>
  );
}
