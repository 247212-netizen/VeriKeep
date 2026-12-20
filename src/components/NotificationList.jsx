"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, ClipboardList, ShieldCheck, Wrench, AlarmClock, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { timeAgo, cn } from "@/lib/utils";

const ICON = { claim: ClipboardList, service: Wrench, warranty: ShieldCheck, reminder: AlarmClock, system: Bell };

export default function NotificationList({ items: initial }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const unread = items.filter((n) => !n.isRead).length;

  async function markRead(id) {
    setItems((l) => l.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    await apiFetch(`/api/notifications/${id}`, { method: "PATCH" }).catch(() => {});
    router.refresh();
  }
  async function markAll() {
    setItems((l) => l.map((n) => ({ ...n, isRead: true })));
    await apiFetch("/api/notifications", { method: "PATCH" }).catch(() => {});
    router.refresh();
  }
  async function remove(id) {
    setItems((l) => l.filter((n) => n._id !== id));
    await apiFetch(`/api/notifications/${id}`, { method: "DELETE" }).catch(() => {});
    router.refresh();
  }

  if (!items.length) return <div className="card px-6 py-14 text-center text-sm text-muted">You&apos;re all caught up.</div>;

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-gold-100 px-5 py-3">
        <p className="text-sm text-muted">{unread} unread</p>
        <button type="button" className="btn-ghost py-1.5" onClick={markAll} disabled={!unread}>
          <CheckCheck className="h-4 w-4" /> Mark all as read
        </button>
      </div>
      <ul className="divide-y divide-gold-100">
        {items.map((n) => {
          const Icon = ICON[n.type] ?? Bell;
          return (
            <li key={n._id} className={cn("flex gap-4 px-5 py-4", !n.isRead && "bg-accent-50/50")}>
              <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", n.type === "reminder" ? "bg-accent-100 text-accent-700" : "bg-gold-100 text-gold-700")}>
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className={cn("text-sm", n.isRead ? "font-medium text-ink" : "font-semibold text-gold-950")}>{n.title}</p>
                  <span className="shrink-0 text-xs text-muted">{timeAgo(n.createdAt)}</span>
                </div>
                <p className="mt-0.5 text-sm text-muted">{n.message}</p>
                <div className="mt-2 flex gap-4 text-xs font-semibold">
                  {n.link && <Link href={n.link} onClick={() => !n.isRead && markRead(n._id)} className="text-accent-600 hover:underline">View</Link>}
                  {!n.isRead && <button type="button" onClick={() => markRead(n._id)} className="text-gold-700 hover:underline">Mark as read</button>}
                  <button type="button" onClick={() => remove(n._id)} className="inline-flex items-center gap-1 text-muted hover:text-red-600" aria-label="Delete notification">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
