import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bell,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Lock,
  Package,
  QrCode,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import Logo from "@/components/Logo";
import { auth } from "@/auth";

const features = [
  { icon: Package, title: "Product registration", text: "Save brand, model, serial number, purchase date, seller and invoice in seconds." },
  { icon: ShieldCheck, title: "Digital warranty cards", text: "Every product gets a warranty card with live status, coverage notes and a QR code." },
  { icon: CalendarClock, title: "Expiry tracking", text: "See what is active, expiring soon or expired at a glance. Never miss a deadline again." },
  { icon: ClipboardCheck, title: "Warranty claims", text: "Submit a claim with evidence and follow it from Submitted to Resolved." },
  { icon: Wrench, title: "Repair & maintenance", text: "Request repairs or servicing and track scheduling and completion." },
  { icon: Bell, title: "Smart reminders", text: "In-app reminders before warranties expire and whenever a claim or service changes." },
  { icon: BarChart3, title: "Admin dashboard", text: "Review claims, manage service queues and see platform trends in one place." },
  { icon: FileText, title: "Reports & export", text: "Filter records and export products, warranties, claims and services as CSV." },
];

const steps = [
  { n: "01", title: "Register your product", text: "Add purchase details and attach your receipt." },
  { n: "02", title: "Get a digital warranty", text: "Your warranty card is created with start and end dates." },
  { n: "03", title: "Claim or request service", text: "If something breaks, submit a claim and track it live." },
];

export default async function Home() {
  const session = await auth();
  const user = session?.user;
  const dashHref = user ? (user.role === "admin" ? "/admin" : user.role === "staff" ? "/admin/services" : "/dashboard") : null;

  return (
    <div className="min-h-screen bg-cream-100">
      <header className="sticky top-0 z-20 border-b border-gold-200/60 bg-cream-50/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-7 text-sm font-medium text-gold-800 md:flex">
            <a href="#features" className="hover:text-accent-600">Features</a>
            <a href="#how" className="hover:text-accent-600">How it works</a>
            <a href="#security" className="hover:text-accent-600">Security</a>
          </nav>
          <div className="flex items-center gap-2">
            {dashHref ? (
              <Link href={dashHref} className="btn-primary">Open dashboard</Link>
            ) : (
              <>
                <Link href="/login" className="btn-ghost">Sign in</Link>
                <Link href="/register" className="btn-primary">Get started</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-gold-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -left-32 top-40 h-[380px] w-[380px] rounded-full bg-gold-100/80 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-300 bg-gold-50 px-3 py-1 text-xs font-semibold text-gold-800">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-500" /> Smart digital warranty & product care
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight text-gold-950 sm:text-5xl lg:text-6xl">
              Every warranty, <span className="bg-gradient-to-r from-gold-500 to-gold-700 bg-clip-text text-transparent">safe</span> and
              always within reach.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              VeriKeep replaces lost paper cards and forgotten receipts with one secure place to register products, track
              warranty expiry, submit claims and request repairs.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={dashHref ?? "/register"} className="btn-primary px-6 py-3 text-base">
                {dashHref ? "Go to dashboard" : "Create free account"} <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#features" className="btn-outline px-6 py-3 text-base">Explore features</a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gold-800">
              {["No more lost receipts", "Expiry reminders", "Claim tracking"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-gold-600" /> {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Warranty card preview */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-4 rotate-3 rounded-[2rem] bg-gradient-to-br from-gold-200 to-gold-400 opacity-60" />
            <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-gold-700 via-gold-800 to-gold-950 p-7 text-cream-50 shadow-2xl">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold-400/25" />
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-200">Digital Warranty</p>
                <ShieldCheck className="h-6 w-6 text-gold-300" />
              </div>
              <p className="mt-6 font-display text-2xl font-bold">Wireless Headphones</p>
              <p className="text-sm text-gold-200">Example Audio · X100</p>
              <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-gold-300">Serial</p>
                  <p className="font-mono">SN-123456</p>
                </div>
                <div>
                  <p className="text-xs text-gold-300">Valid until</p>
                  <p className="font-semibold">15 Nov 2027</p>
                </div>
              </div>
              <div className="mt-6">
                <div className="mb-1.5 flex justify-between text-xs text-gold-200">
                  <span>Coverage used</span>
                  <span>8%</span>
                </div>
                <div className="h-2 rounded-full bg-cream-50/15">
                  <div className="h-2 w-[8%] rounded-full bg-accent-500" />
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between">
                <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-200">● Active</span>
                <span className="flex items-center gap-1.5 font-mono text-xs text-gold-200">
                  <QrCode className="h-4 w-4" /> WW-7KQ4M2XA
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-y border-gold-200/70 bg-gold-50/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">Everything in one place</p>
          <h2 className="mt-2 text-center font-display text-3xl font-bold text-gold-950 sm:text-4xl">Built for owners and service teams</h2>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="card p-6 transition hover:-translate-y-1 hover:shadow-md">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-gold-300 to-gold-600 text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-semibold text-gold-950">{title}</h3>
                <p className="mt-1.5 text-sm text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-center font-display text-3xl font-bold text-gold-950 sm:text-4xl">How it works</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="card relative p-7">
                <span className="font-display text-5xl font-extrabold text-gold-200">{s.n}</span>
                <h3 className="mt-2 text-lg font-semibold text-gold-950">{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security */}
      <section id="security" className="pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-8 overflow-hidden rounded-3xl bg-gradient-to-br from-gold-800 to-gold-950 p-8 text-cream-50 sm:p-12 lg:grid-cols-2">
            <div>
              <Lock className="h-8 w-8 text-gold-300" />
              <h2 className="mt-4 font-display text-3xl font-bold">Your records stay yours</h2>
              <p className="mt-3 text-gold-100/90">
                Passwords are hashed, every request is checked on the server, and customers can only ever see the products,
                warranties and claims linked to their own account.
              </p>
            </div>
            <div className="flex flex-col items-start gap-4 lg:items-end">
              <Link href={dashHref ?? "/register"} className="btn-primary px-6 py-3 text-base">
                {dashHref ? "Open dashboard" : "Register your first product"} <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="text-sm text-gold-200">Free for customers. Takes under a minute.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-gold-200/70 bg-cream-50">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:px-6">
          <Logo />
          <p>© {new Date().getFullYear()} VeriKeep. Smart Digital Warranty & Product Care Platform.</p>
        </div>
      </footer>
    </div>
  );
}
