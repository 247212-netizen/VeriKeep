"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { registerSchema } from "@/validations/auth";
import { z } from "zod";
import Alert from "@/components/Alert";
import Field from "@/components/Field";

export default function RegisterForm() {
  const router = useRouter();
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(z.flattenError(parsed.error).fieldErrors);
      return;
    }
    setErrors({});
    setMessage("");
    setPending(true);
    try {
      await apiFetch("/api/register", { method: "POST", body: values });
      router.push("/login?registered=1");
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Alert>{message}</Alert>
      <Field label="Full name" name="name" error={errors.name} required>
        <input id="name" name="name" autoComplete="name" className="input" />
      </Field>
      <Field label="Email" name="email" error={errors.email} required>
        <input id="email" name="email" type="email" autoComplete="email" className="input" />
      </Field>
      <Field label="Phone" name="phone" error={errors.phone}>
        <input id="phone" name="phone" type="tel" autoComplete="tel" className="input" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Password" name="password" error={errors.password} hint="8+ characters with a letter and a number" required>
          <input id="password" name="password" type="password" autoComplete="new-password" className="input" />
        </Field>
        <Field label="Confirm password" name="confirmPassword" error={errors.confirmPassword} required>
          <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" className="input" />
        </Field>
      </div>
      <button type="submit" disabled={pending} className="btn-primary w-full py-3">
        <UserPlus className="h-4 w-4" /> {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
