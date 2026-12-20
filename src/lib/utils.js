import { format, formatDistanceToNow } from "date-fns";

export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(value, pattern = "dd MMM yyyy") {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return format(d, pattern);
}

export function timeAgo(value) {
  if (!value) return "";
  return formatDistanceToNow(new Date(value), { addSuffix: true });
}

export function formatMoney(value) {
  if (value === undefined || value === null || value === "") return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

/** Convert Mongoose docs (ObjectIds, Dates) into plain JSON for client components. */
export function serialize(data) {
  return JSON.parse(JSON.stringify(data));
}

export function escapeRegex(text = "") {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function toCsv(rows, columns) {
  const esc = (v) => {
    if (v === undefined || v === null) return "";
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = columns.map((c) => esc(c.label)).join(",");
  const body = rows.map((r) => columns.map((c) => esc(c.value(r))).join(",")).join("\n");
  return `${header}\n${body}`;
}
