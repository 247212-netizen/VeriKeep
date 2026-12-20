import Link from "next/link";
import { Suspense } from "react";
import LoginForm from "@/components/forms/LoginForm";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-bold text-gold-950">Welcome back</h1>
      <p className="mt-1 text-sm text-muted">Sign in to manage your products and warranties.</p>
      <div className="mt-8">
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
      <p className="mt-6 text-center text-sm text-muted">
        New to VeriKeep?{" "}
        <Link href="/register" className="font-semibold text-accent-600 hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
