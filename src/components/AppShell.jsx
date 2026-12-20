"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ClipboardList,
  FileBarChart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShieldCheck,
  Users,
  Wrench,
  X,
} from "lucide-react";
import Logo from "./Logo";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/app/actions/auth";

const ICONS = { LayoutDashboard, Package, ShieldCheck, ClipboardList, Wrench, Bell, Settings, Users, FileBarChart };

export default function AppShell({ nav, user, unread = 0, homeHref, searchAction, children, areaLabel }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  const isActive = (href) => (href === homeHref ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  const sidebar = (
    <div className="flex h-full flex-col bg-gradient-to-b from-gold-800 via-gold-900 to-gold-950 text-cream-100">
      <div className="flex h-16 items-center justify-between px-5">
        <Logo href={homeHref} light />
        <button className="rounded-lg p-1 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
          <X className="h-5 w-5" />
        </button>
      </div>
      {areaLabel && (
        <p className="px-6 pb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300/80">{areaLabel}</p>
      )}
      <nav className="flex-1 space-y-1 px-3 py-2" aria-label="Main">
        {nav.map((item) => {
          const Icon = ICONS[item.icon] ?? LayoutDashboard;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active ? "bg-cream-50/12 text-white" : "text-gold-100/85 hover:bg-cream-50/8 hover:text-white"
              )}
            >
              {active && <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-accent-500" />}
              <Icon className={cn("h-[18px] w-[18px]", active ? "text-accent-400" : "text-gold-300")} />
              <span className="flex-1">{item.label}</span>
              {item.icon === "Bell" && unread > 0 && (
                <span className="rounded-full bg-accent-500 px-2 py-0.5 text-[11px] font-bold text-white">{unread}</span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="m-3 rounded-2xl bg-cream-50/8 p-3">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gold-400 font-bold text-gold-950">
            {user.name?.[0]?.toUpperCase() ?? "U"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-xs capitalize text-gold-200/80">{user.role}</p>
          </div>
          <form action={signOutAction}>
            <button className="rounded-lg p-2 text-gold-200 hover:bg-cream-50/10 hover:text-white" aria-label="Sign out" title="Sign out">
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-gold-950/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 shadow-2xl">{sidebar}</aside>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-gold-200/70 bg-cream-50/90 px-4 backdrop-blur sm:px-6">
          <button className="rounded-lg p-2 text-gold-800 hover:bg-gold-50 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          {searchAction && (
            <form
              className="relative hidden max-w-md flex-1 sm:block"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                router.push(`${searchAction}?q=${encodeURIComponent(q)}`);
              }}
            >
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-500" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search products, brands, serial numbers…"
                aria-label="Search"
                className="input pl-9"
              />
            </form>
          )}
          <div className="ml-auto flex items-center gap-2">
            {user.notificationsHref && (
              <Link
                href={user.notificationsHref}
                className="relative rounded-xl p-2.5 text-gold-800 hover:bg-gold-50"
                aria-label={`Notifications${unread ? ` (${unread} unread)` : ""}`}
              >
                <Bell className="h-5 w-5" />
                {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-accent-500 ring-2 ring-cream-50" />}
              </Link>
            )}
            <span className="hidden text-sm text-muted sm:inline">
              Hi, <span className="font-semibold text-gold-900">{user.name?.split(" ")[0]}</span>
            </span>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
