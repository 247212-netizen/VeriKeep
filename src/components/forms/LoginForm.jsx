"use client";
import { useActionState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { LogIn } from "lucide-react";
import { loginAction } from "@/app/actions/login";
import Alert from "@/components/Alert";

export default function LoginForm() {
  const params = useSearchParams();
  const [state, action, pending] = useActionState(loginAction, {});

  useEffect(() => {
    // Full navigation so the new session cookie is picked up everywhere.
    if (state?.ok) window.location.assign(state.destination);
  }, [state]);

  return (
    <form action={action} className="space-y-4">
      {params.get("registered") && !state?.error && (
        <Alert tone="success">Account created. Sign in to continue.</Alert>
      )}
      <Alert>{state?.error}</Alert>
      <input type="hidden" name="callbackUrl" value={params.get("callbackUrl") ? new URL(params.get("callbackUrl"), "http://x").pathname : ""} />
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="input" placeholder="you@example.com" />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="input" />
      </div>
      <button type="submit" disabled={pending || state?.ok} className="btn-primary w-full py-3">
        <LogIn className="h-4 w-4" />
        {pending || state?.ok ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
