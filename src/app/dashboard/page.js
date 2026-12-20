import Link from "next/link";
import { AlertTriangle, ClipboardList, Package, Plus, ShieldCheck, Wrench, Bell } from "lucide-react";
import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { Claim, Notification, ServiceRequest, User } from "@/models";
import { customerOverview } from "@/services/statsService";
import { generateExpiryReminders } from "@/services/notificationService";
import { listProducts } from "@/services/productService";
import { formatDate, serialize, timeAgo } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import ProductCard from "@/components/ProductCard";
import EmptyState from "@/components/EmptyState";

export const metadata = { title: "Overview" };

export default async function DashboardPage() {
  const sessionUser = await requirePageUser(["customer"]);
  await connectDB();
  const me = await User.findById(sessionUser.id).lean();
  const reminderDays = me?.preferences?.reminderDays ?? 30;
  await generateExpiryReminders(sessionUser.id);

  const [stats, products, claims, services, notes] = await Promise.all([
    customerOverview(sessionUser.id, reminderDays),
    listProducts({ ...sessionUser, reminderDays }, { limit: 6 }),
    Claim.find({ ownerId: sessionUser.id }).populate("productId", "productName").sort({ submittedAt: -1 }).limit(5).lean(),
    ServiceRequest.find({ ownerId: sessionUser.id }).populate("productId", "productName").sort({ createdAt: -1 }).limit(5).lean(),
    Notification.find({ ownerId: sessionUser.id }).sort({ createdAt: -1 }).limit(5).lean(),
  ]);
  const data = serialize({ products: products.items, claims, services, notes });

  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back, ${sessionUser.name?.split(" ")[0]}`}
        description="Here is what is happening with your products and warranties."
        actions={
          <>
            <Link href="/dashboard/claims/new" className="btn-outline">
              <ClipboardList className="h-4 w-4" /> Submit claim
            </Link>
            <Link href="/dashboard/products/new" className="btn-primary">
              <Plus className="h-4 w-4" /> Register product
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Registered Products" value={stats.products} icon={Package} href="/dashboard/products" />
        <StatCard label="Active Warranties" value={stats.activeWarranties} icon={ShieldCheck} href="/dashboard/warranties?status=active" hint={stats.pending ? `${stats.pending} awaiting verification` : undefined} />
        <StatCard label="Expiring Soon" value={stats.expiringSoon} icon={AlertTriangle} href="/dashboard/warranties?status=expiring_soon" highlight={stats.expiringSoon > 0} hint={`Within ${reminderDays} days`} />
        <StatCard label="Open Claims" value={stats.openClaims} icon={ClipboardList} href="/dashboard/claims" hint={`${stats.openServices} open service request${stats.openServices === 1 ? "" : "s"}`} />
      </div>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-gold-950">Your products</h2>
          <Link href="/dashboard/products" className="text-sm font-semibold text-accent-600 hover:underline">View all</Link>
        </div>
        {data.products.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        ) : (
          <EmptyState icon={Package} title="No products yet" description="Register a product to create its digital warranty card." actionHref="/dashboard/products/new" actionLabel="Register your first product" />
        )}
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Panel title="Recent claims" href="/dashboard/claims" icon={ClipboardList}>
          {data.claims.map((c) => (
            <Row key={c._id} href={`/dashboard/claims/${c._id}`} title={c.productId?.productName} sub={`${c.claimNumber} · ${formatDate(c.submittedAt)}`}>
              <StatusBadge kind="claim" status={c.status} />
            </Row>
          ))}
        </Panel>
        <Panel title="Service updates" href="/dashboard/services" icon={Wrench}>
          {data.services.map((s) => (
            <Row key={s._id} href="/dashboard/services" title={s.productId?.productName} sub={`${s.requestType} · ${formatDate(s.createdAt)}`}>
              <StatusBadge kind="service" status={s.status} />
            </Row>
          ))}
        </Panel>
        <Panel title="Reminders & activity" href="/dashboard/notifications" icon={Bell}>
          {data.notes.map((n) => (
            <Row key={n._id} href={n.link || "/dashboard/notifications"} title={n.title} sub={timeAgo(n.createdAt)}>
              {!n.isRead && <span className="h-2 w-2 rounded-full bg-accent-500" aria-label="unread" />}
            </Row>
          ))}
        </Panel>
      </div>
    </>
  );
}

function Panel({ title, href, icon: Icon, children }) {
  const empty = !children || (Array.isArray(children) && children.length === 0);
  return (
    <section className="card p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-semibold text-gold-950">
          <Icon className="h-4 w-4 text-gold-600" /> {title}
        </h3>
        <Link href={href} className="text-xs font-semibold text-accent-600 hover:underline">See all</Link>
      </div>
      {empty ? <p className="py-6 text-center text-sm text-muted">Nothing here yet.</p> : <ul className="divide-y divide-gold-100">{children}</ul>}
    </section>
  );
}

function Row({ href, title, sub, children }) {
  return (
    <li>
      <Link href={href} className="flex items-center justify-between gap-3 py-2.5 hover:opacity-80">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink">{title}</p>
          <p className="truncate text-xs text-muted">{sub}</p>
        </div>
        {children}
      </Link>
    </li>
  );
}
