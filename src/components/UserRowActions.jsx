"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/client";

export default function UserRowActions({ user, isSelf }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function update(body) {
    setBusy(true);
    setError("");
    try {
      await apiFetch(`/api/admin/users/${user._id}`, { method: "PATCH", body });
      router.refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (isSelf) return <span className="text-xs text-muted">You</span>;
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-2">
        <select aria-label="Role" value={user.role} disabled={busy} onChange={(e) => update({ role: e.target.value })} className="input w-32 py-1.5 text-xs">
          <option value="customer">Customer</option>
          <option value="staff">Staff</option>
          <option value="admin">Admin</option>
        </select>
        <button type="button" disabled={busy} onClick={() => update({ isActive: !user.isActive })} className={user.isActive ? "btn-danger py-1.5 text-xs" : "btn-gold py-1.5 text-xs"}>
          {user.isActive ? "Deactivate" : "Activate"}
        </button>
      </div>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}
