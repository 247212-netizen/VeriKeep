import Link from "next/link";
import Logo from "@/components/Logo";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <Logo className="mb-8" />
      <p className="font-display text-7xl font-extrabold text-gold-300">404</p>
      <h1 className="mt-2 font-display text-2xl font-bold text-gold-950">We couldn&apos;t find that page</h1>
      <p className="mt-2 text-sm text-muted">It may have been moved, or you may not have access to it.</p>
      <Link href="/" className="btn-primary mt-6">Back to home</Link>
    </div>
  );
}
