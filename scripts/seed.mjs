/**
 * Seeds an admin, a service technician and a demo customer with sample
 * products, warranties, a claim and a service request.
 *
 *   npm run seed            (reads .env.local)
 *   npm run seed -- --reset (wipes the database first)
 */
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { addMonths, subMonths, subDays } from "date-fns";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set. Create .env.local first.");
  process.exit(1);
}
await mongoose.connect(uri, { dbName: process.env.MONGODB_DB || undefined });
const db = mongoose.connection.db;

if (process.argv.includes("--reset")) {
  await db.dropDatabase();
  console.log("Database reset.");
}

const now = new Date();
const users = db.collection("users");
const hash = (p) => bcrypt.hash(p, 12);

async function upsertUser(email, data) {
  const existing = await users.findOne({ email });
  if (existing) return existing._id;
  const r = await users.insertOne({
    email,
    isActive: true,
    preferences: { reminderDays: 30, emailNotifications: true },
    createdAt: now,
    updatedAt: now,
    ...data,
  });
  return r.insertedId;
}

const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@verikeep.app").toLowerCase();
const adminId = await upsertUser(adminEmail, {
  name: "VeriKeep Admin",
  role: "admin",
  passwordHash: await hash(process.env.SEED_ADMIN_PASSWORD || "Admin12345"),
});
const staffId = await upsertUser("tech@verikeep.app", { name: "Sam Technician", role: "staff", passwordHash: await hash("Staff12345") });
const customerId = await upsertUser("demo@verikeep.app", {
  name: "Ayesha Khan",
  role: "customer",
  phone: "+92 300 1234567",
  passwordHash: await hash("Demo12345"),
});

const products = db.collection("products");
if ((await products.countDocuments({ ownerId: customerId })) === 0) {
  const code = () => `WW-${Math.random().toString(36).slice(2, 10).toUpperCase().replace(/[01IO]/g, "X")}`;
  const samples = [
    { productName: "Wireless Headphones", brand: "Example Audio", model: "X100", category: "Audio", serialNumber: "SN-123456", purchaseDate: subMonths(now, 2), seller: "ABC Electronics", purchasePrice: 129, months: 12, invoice: true },
    { productName: "Smart Refrigerator", brand: "CoolHome", model: "CH-540", category: "Home Appliance", serialNumber: "CH540-99812", purchaseDate: subDays(subMonths(now, 23), 12), seller: "Mega Mart", purchasePrice: 1450, months: 24, invoice: true },
    { productName: "Laptop Pro 14", brand: "Nimbus", model: "NP14-2025", category: "Computer & Laptop", serialNumber: "NB-77XQ21", purchaseDate: subMonths(now, 6), seller: "TechHub", purchasePrice: 1199, months: 24, invoice: false },
    { productName: "Air Fryer", brand: "Kitchenly", model: "AF-55", category: "Kitchen", serialNumber: "KAF55-00417", purchaseDate: subMonths(now, 15), seller: "HomeStore", purchasePrice: 89, months: 12, invoice: true },
  ];
  const created = [];
  for (const s of samples) {
    const { months, invoice, ...p } = s;
    const r = await products.insertOne({
      ...p,
      ownerId: customerId,
      invoiceUrl: invoice ? "https://example.com/receipts/sample.pdf" : undefined,
      isArchived: false,
      createdAt: subDays(now, Math.floor(Math.random() * 150)),
      updatedAt: now,
    });
    const w = await db.collection("warranties").insertOne({
      ownerId: customerId,
      productId: r.insertedId,
      warrantyCode: code(),
      type: "standard",
      startDate: s.purchaseDate,
      endDate: addMonths(s.purchaseDate, months),
      durationMonths: months,
      provider: s.brand,
      verification: invoice ? "verified" : "pending",
      terms: "Covers manufacturing defects and hardware failures under normal use. Excludes accidental damage, liquid damage, unauthorised repairs and normal wear and tear.",
      coverageNotes: "Parts and labour",
      createdAt: now,
      updatedAt: now,
    });
    created.push({ productId: r.insertedId, warrantyId: w.insertedId, ...s });
  }
  const hp = created[0];
  const claim = await db.collection("claims").insertOne({
    claimNumber: "CLM-DEMO0001",
    ownerId: customerId,
    productId: hp.productId,
    warrantyId: hp.warrantyId,
    claimType: "Manufacturing Defect",
    issueDescription: "The left speaker stopped working after two weeks of normal use.",
    attachments: [],
    status: "submitted",
    eligibility: { warrantyStatus: "active", eligible: true, note: "Warranty is active." },
    submittedAt: subDays(now, 2),
    history: [{ status: "submitted", note: "Claim submitted", byRole: "customer", by: customerId, at: subDays(now, 2) }],
    createdAt: subDays(now, 2),
    updatedAt: now,
  });
  await db.collection("servicerequests").insertOne({
    requestNumber: "SRV-DEMO0001",
    ownerId: customerId,
    productId: created[1].productId,
    requestType: "Maintenance",
    description: "Annual maintenance check and filter replacement.",
    status: "scheduled",
    assignedTo: staffId,
    scheduledAt: addMonths(now, 0.25),
    history: [{ status: "requested", note: "Request created", by: customerId, at: subDays(now, 5) }],
    createdAt: subDays(now, 5),
    updatedAt: now,
  });
  await db.collection("notifications").insertOne({
    ownerId: customerId,
    title: "Claim submitted",
    message: "Your claim CLM-DEMO0001 for Wireless Headphones has been received.",
    type: "claim",
    relatedRecordId: claim.insertedId,
    link: `/dashboard/claims/${claim.insertedId}`,
    isRead: false,
    createdAt: subDays(now, 2),
    updatedAt: now,
  });
}

console.log(`
Seed complete.
  Admin:     ${adminEmail} / ${process.env.SEED_ADMIN_PASSWORD || "Admin12345"}
  Staff:     tech@verikeep.app / Staff12345
  Customer:  demo@verikeep.app / Demo12345
Change these passwords before going live.`);
console.log(`(admin id ${adminId})`);
await mongoose.disconnect();
