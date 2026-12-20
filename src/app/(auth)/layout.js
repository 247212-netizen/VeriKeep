import Logo from "@/components/Logo";
import { ShieldCheck, Bell, ClipboardCheck } from "lucide-react";

export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-gold-700 via-gold-800 to-gold-950 p-12 text-cream-50 lg:flex lg:flex-col">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gold-400/20" />
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-gold-500/15" />
        <Logo light />
        <div className="relative mt-auto max-w-md">
          <h2 className="font-display text-4xl font-bold leading-tight">Keep every warranty safe, organised and ready to claim.</h2>
          <ul className="mt-8 space-y-4 text-gold-100">
            {[
              [ShieldCheck, "Digital warranty cards for every product"],
              [Bell, "Reminders before your warranty expires"],
              [ClipboardCheck, "Track claims and repairs in real time"],
            ].map(([Icon, t]) => (
              <li key={t} className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-cream-50/10">
                  <Icon className="h-4 w-4 text-accent-400" />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-col justify-center px-4 py-12 sm:px-10">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
