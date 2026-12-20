import Link from "next/link";
import RegisterForm from "@/components/forms/RegisterForm";

export const metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-bold text-gold-950">Create your account</h1>
      <p className="mt-1 text-sm text-muted">Start keeping your warranties in one secure place.</p>
      <div className="mt-8">
        <RegisterForm />
      </div>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-accent-600 hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
