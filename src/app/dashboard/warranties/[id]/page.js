import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { ClipboardList, Package } from "lucide-react";
import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { User, Warranty } from "@/models";
import { decorateWarranty } from "@/services/warrantyService";
import { getBaseUrl } from "@/lib/baseUrl";
import { serialize } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import WarrantyCard from "@/components/WarrantyCard";
import PrintButton from "@/components/PrintButton";
import Alert from "@/components/Alert";

export default async function WarrantyDetailPage({ params, searchParams }) {
  const user = await requirePageUser(["customer"]);
  const { id } = await params;
  const sp = await searchParams;
  await connectDB();
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();
  const doc = await Warranty.findOne({ _id: id, ownerId: user.id }).populate("productId").lean();
  if (!doc) notFound();
  const me = await User.findById(user.id).lean();
  const warranty = serialize(decorateWarranty(doc, me?.preferences?.reminderDays));
  const product = warranty.productId;
  const qr = await QRCode.toDataURL(`${await getBaseUrl()}/verify/${warranty.warrantyCode}`, {
    margin: 1,
    width: 240,
    color: { dark: "#3f2f0d", light: "#fffdf8" },
  });

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        eyebrow="Warranty card"
        title={product.productName}
        actions={
          <>
            <PrintButton />
            <Link href={`/dashboard/products/${product._id}`} className="btn-outline print:hidden"><Package className="h-4 w-4" /> Product</Link>
            {["active", "expiring_soon", "pending_verification"].includes(warranty.status) && (
              <Link href={`/dashboard/claims/new?productId=${product._id}`} className="btn-primary print:hidden"><ClipboardList className="h-4 w-4" /> Submit claim</Link>
            )}
          </>
        }
      />
      {sp.new && <Alert tone="success" className="mb-5">Product registered. Here is your digital warranty card.</Alert>}
      {warranty.status === "pending_verification" && (
        <Alert tone="info" className="mb-5">
          This warranty is awaiting verification. Attach your receipt on the product page to verify it instantly, or our team will review it.
        </Alert>
      )}
      <WarrantyCard warranty={warranty} product={product} qr={qr} ownerName={me?.name} />

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="card p-6">
          <h2 className="mb-2 font-display text-lg font-semibold text-gold-950">Warranty terms</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted">{warranty.terms}</p>
        </section>
        <section className="card p-6">
          <h2 className="mb-2 font-display text-lg font-semibold text-gold-950">Coverage notes</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted">{warranty.coverageNotes || "No additional coverage notes."}</p>
          <p className="mt-4 text-xs text-muted">
            Verification: <span className="font-semibold capitalize text-gold-800">{warranty.verification}</span>
          </p>
        </section>
      </div>
    </div>
  );
}
