"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, KeyRound } from "lucide-react";
import { apiFetch } from "@/lib/client";
import Field from "@/components/Field";
import Alert from "@/components/Alert";

export function ProfileForm({ user }) {
  const router = useRouter();
  const [state, setState] = useState({});
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = Object.fromEntries(fd);
    body.emailNotifications = fd.get("emailNotifications") === "on";
    setBusy(true);
    try {
      await apiFetch("/api/profile", { method: "PATCH", body });
      setState({ ok: "Profile saved." });
      router.refresh();
    } catch (err) {
      setState({ error: err.message, errors: err.errors });
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="card space-y-4 p-6">
      <h2 className="font-display text-lg font-semibold text-gold-950">Profile</h2>
      <Alert tone="success">{state.ok}</Alert>
      <Alert>{state.error}</Alert>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" name="name" error={state.errors?.name}><input id="name" name="name" defaultValue={user.name} className="input" /></Field>
        <Field label="Email" name="email" hint="Email cannot be changed"><input id="email" value={user.email} disabled className="input disabled:bg-cream-200" /></Field>
        <Field label="Phone" name="phone" error={state.errors?.phone}><input id="phone" name="phone" defaultValue={user.phone} className="input" /></Field>
        <Field label="Address" name="address" error={state.errors?.address}><input id="address" name="address" defaultValue={user.address} className="input" /></Field>
      </div>
      <h3 className="pt-2 font-semibold text-gold-900">Reminder preferences</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Remind me before expiry" name="reminderDays" error={state.errors?.reminderDays}>
          <select id="reminderDays" name="reminderDays" defaultValue={user.preferences?.reminderDays ?? 30} className="input">
            {[7, 14, 30, 60, 90].map((d) => <option key={d} value={d}>{d} days before</option>)}
          </select>
        </Field>
        <label className="mt-7 flex items-center gap-2 text-sm">
          <input type="checkbox" name="emailNotifications" defaultChecked={user.preferences?.emailNotifications ?? true} className="h-4 w-4 accent-accent-600" />
          Email me reminders (when email is configured)
        </label>
      </div>
      <div className="flex justify-end">
        <button className="btn-primary" disabled={busy}><Save className="h-4 w-4" /> {busy ? "Saving…" : "Save profile"}</button>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [state, setState] = useState({});
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    try {
      await apiFetch("/api/profile/password", { method: "POST", body: Object.fromEntries(new FormData(form)) });
      setState({ ok: "Password changed." });
      form.reset();
    } catch (err) {
      setState({ error: err.message, errors: err.errors });
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="card space-y-4 p-6">
      <h2 className="font-display text-lg font-semibold text-gold-950">Change password</h2>
      <Alert tone="success">{state.ok}</Alert>
      <Alert>{state.error}</Alert>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Current password" name="currentPassword" error={state.errors?.currentPassword}>
          <input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" className="input" />
        </Field>
        <Field label="New password" name="newPassword" error={state.errors?.newPassword} hint="8+ characters with a letter and a number">
          <input id="newPassword" name="newPassword" type="password" autoComplete="new-password" className="input" />
        </Field>
      </div>
      <div className="flex justify-end">
        <button className="btn-outline" disabled={busy}><KeyRound className="h-4 w-4" /> {busy ? "Updating…" : "Update password"}</button>
      </div>
    </form>
  );
}
