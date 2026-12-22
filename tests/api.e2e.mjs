/**
 * End-to-end API tests against a running server with seeded data.
 *   npm run seed && npm run build && npm start
 *   BASE_URL=http://localhost:3000 npm run test:e2e
 * Covers the test plan in the project report (section 15).
 */
import { test, before } from "node:test";
import assert from "node:assert/strict";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const unique = Date.now().toString(36).toUpperCase();

class Client {
  jar = new Map();
  async req(path, { method = "GET", body, form } = {}) {
    const headers = { cookie: [...this.jar].map(([k, v]) => `${k}=${v}`).join("; ") };
    let payload;
    if (form) {
      headers["content-type"] = "application/x-www-form-urlencoded";
      payload = new URLSearchParams(form).toString();
    } else if (body !== undefined) {
      headers["content-type"] = "application/json";
      payload = JSON.stringify(body);
    }
    const res = await fetch(BASE + path, { method, headers, body: payload, redirect: "manual" });
    for (const c of res.headers.getSetCookie()) {
      const [pair] = c.split(";");
      const i = pair.indexOf("=");
      this.jar.set(pair.slice(0, i), pair.slice(i + 1));
    }
    let json = null;
    const text = await res.text();
    try { json = JSON.parse(text); } catch { json = text; }
    return { status: res.status, json, headers: res.headers };
  }
  async login(email, password) {
    const { json } = await this.req("/api/auth/csrf");
    await this.req("/api/auth/callback/credentials", { method: "POST", form: { csrfToken: json.csrfToken, email, password } });
    const s = await this.req("/api/auth/session");
    return s.json?.user;
  }
}

const anon = new Client();
const customer = new Client();
const other = new Client();
const admin = new Client();
const staff = new Client();
const email = `tester-${unique.toLowerCase()}@example.com`;
let productId, claimId, serviceId, otherProductId;

before(async () => {
  assert.equal((await admin.login("admin@verikeep.app", "Admin12345"))?.role, "admin");
  assert.equal((await staff.login("tech@verikeep.app", "Staff12345"))?.role, "staff");
  assert.equal((await other.login("demo@verikeep.app", "Demo12345"))?.role, "customer");
});

test("register with valid details creates an account", async () => {
  const r = await anon.req("/api/register", { method: "POST", body: { name: "Test User", email, password: "Passw0rd!", confirmPassword: "Passw0rd!" } });
  assert.equal(r.status, 201, JSON.stringify(r.json));
});

test("register with an existing email is rejected", async () => {
  const r = await anon.req("/api/register", { method: "POST", body: { name: "Dup", email, password: "Passw0rd!", confirmPassword: "Passw0rd!" } });
  assert.equal(r.status, 409);
  assert.equal(r.json.success, false);
});

test("register validation errors return 422 with field errors", async () => {
  const r = await anon.req("/api/register", { method: "POST", body: { name: "x", email: "bad", password: "short", confirmPassword: "nope" } });
  assert.equal(r.status, 422);
  assert.ok(r.json.errors.email && r.json.errors.password);
});

test("login with incorrect password is denied", async () => {
  const c = new Client();
  assert.equal(await c.login(email, "WrongPass1"), undefined);
});

test("login with correct password works", async () => {
  const user = await customer.login(email, "Passw0rd!");
  assert.equal(user?.email, email);
  assert.equal(user?.role, "customer");
});

test("protected API without a session returns 401", async () => {
  assert.equal((await anon.req("/api/products")).status, 401);
});

test("dashboard without a session redirects to login", async () => {
  const r = await anon.req("/dashboard");
  assert.ok([302, 307].includes(r.status));
  assert.match(r.headers.get("location"), /\/login/);
});

test("register a valid product creates a warranty", async () => {
  const r = await customer.req("/api/products", {
    method: "POST",
    body: { productName: "Test Phone", brand: "Acme", model: "P1", category: "Mobile & Tablet", serialNumber: `T-${unique}`, purchaseDate: new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), seller: "Shop", warrantyMonths: 12, invoiceUrl: "https://example.com/r.pdf" },
  });
  assert.equal(r.status, 201, JSON.stringify(r.json));
  productId = r.json.data.product._id;
  assert.match(r.json.data.warranty.warrantyCode, /^WW-/);
  assert.equal(r.json.data.warranty.verification, "verified");
  const list = await customer.req("/api/products");
  assert.ok(list.json.data.items.some((p) => p._id === productId));
});

test("duplicate serial number (same brand) is rejected", async () => {
  const r = await customer.req("/api/products", {
    method: "POST",
    body: { productName: "Again", brand: "acme", model: "P1", serialNumber: `t-${unique}`, purchaseDate: "2026-01-01", warrantyMonths: 12 },
  });
  assert.equal(r.status, 409);
});

test("future purchase date is rejected", async () => {
  const r = await customer.req("/api/products", {
    method: "POST",
    body: { productName: "Future", brand: "Acme", model: "F", serialNumber: `F-${unique}`, purchaseDate: "2099-01-01", warrantyMonths: 12 },
  });
  assert.equal(r.status, 422);
});

test("viewing another customer's product is denied", async () => {
  const mine = await other.req("/api/products");
  otherProductId = mine.json.data.items[0]._id;
  const r = await customer.req(`/api/products/${otherProductId}`);
  assert.equal(r.status, 404);
  const put = await customer.req(`/api/products/${otherProductId}`, { method: "PUT", body: { notes: "hacked" } });
  assert.equal(put.status, 404);
});

test("submit a claim for an owned eligible product", async () => {
  const r = await customer.req("/api/claims", {
    method: "POST",
    body: { productId, claimType: "Hardware Failure", issueDescription: "Screen flickers constantly after a week.", attachments: [] },
  });
  assert.equal(r.status, 201, JSON.stringify(r.json));
  claimId = r.json.data._id;
  assert.equal(r.json.data.status, "submitted");
});

test("a second open claim on the same product is blocked", async () => {
  const r = await customer.req("/api/claims", {
    method: "POST",
    body: { productId, claimType: "Other", issueDescription: "Another problem appeared on this device.", attachments: [] },
  });
  assert.equal(r.status, 409);
});

test("claim for another customer's product is rejected", async () => {
  const r = await customer.req("/api/claims", {
    method: "POST",
    body: { productId: otherProductId, claimType: "Other", issueDescription: "Trying to claim someone else's product.", attachments: [] },
  });
  assert.equal(r.status, 404);
});

test("claim for an expired warranty is rejected by policy", async () => {
  const p = await customer.req("/api/products", {
    method: "POST",
    body: { productName: "Old Kettle", brand: "Acme", model: "K", serialNumber: `K-${unique}`, purchaseDate: "2020-01-01", warrantyMonths: 12 },
  });
  assert.equal(p.status, 201);
  const r = await customer.req("/api/claims", {
    method: "POST",
    body: { productId: p.json.data.product._id, claimType: "Other", issueDescription: "Kettle no longer heats any water.", attachments: [] },
  });
  assert.equal(r.status, 422);
  assert.match(r.json.message, /expired/i);
});

test("customer attempting an admin action is rejected", async () => {
  const r = await customer.req(`/api/admin/claims/${claimId}`, { method: "PATCH", body: { status: "approved" } });
  assert.equal(r.status, 403);
  assert.equal((await customer.req("/api/admin/overview")).status, 403);
  assert.equal((await customer.req("/api/admin/export?type=claims")).status, 403);
});

test("customers never receive internal admin notes", async () => {
  await admin.req(`/api/admin/claims/${claimId}`, { method: "PATCH", body: { status: "under_review", adminNotes: "SECRET-NOTE" } });
  const r = await customer.req(`/api/claims/${claimId}`);
  assert.equal(r.status, 200);
  assert.equal(r.json.data.adminNotes, undefined);
});

test("invalid status transitions are refused", async () => {
  const r = await admin.req(`/api/admin/claims/${claimId}`, { method: "PATCH", body: { status: "resolved" } });
  assert.equal(r.status, 422);
});

test("admin approves a claim and the customer sees it, with a repair request", async () => {
  const r = await admin.req(`/api/admin/claims/${claimId}`, {
    method: "PATCH",
    body: { status: "approved", customerMessage: "Approved, we'll repair it.", createServiceRequest: true },
  });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.ok(r.json.data.serviceRequestId);
  const c = await customer.req(`/api/claims/${claimId}`);
  assert.equal(c.json.data.status, "approved");
  const n = await customer.req("/api/notifications");
  assert.ok(n.json.data.items.some((x) => /approved/i.test(x.title)));
});

test("create a service request; visible to customer and authorised staff", async () => {
  const r = await customer.req("/api/services", { method: "POST", body: { productId, requestType: "Maintenance", description: "Please clean and inspect the device." } });
  assert.equal(r.status, 201, JSON.stringify(r.json));
  serviceId = r.json.data._id;
  assert.ok((await customer.req("/api/services")).json.data.some((s) => s._id === serviceId));
  // staff cannot update until assigned
  assert.equal((await staff.req(`/api/services/${serviceId}`, { method: "PATCH", body: { status: "in_progress" } })).status, 403);
  const staffUser = (await staff.req("/api/auth/session")).json.user;
  const a = await admin.req(`/api/services/${serviceId}`, { method: "PATCH", body: { assignedTo: staffUser.id, scheduledAt: "2027-01-10" } });
  assert.equal(a.status, 200, JSON.stringify(a.json));
  assert.ok((await staff.req("/api/services")).json.data.some((s) => s._id === serviceId));
  const u = await staff.req(`/api/services/${serviceId}`, { method: "PATCH", body: { status: "completed", serviceNotes: "Cleaned." } });
  assert.equal(u.status, 200);
});

test("customer can only cancel, not change other fields", async () => {
  const r = await customer.req(`/api/services/${serviceId}`, { method: "PATCH", body: { serviceNotes: "edit" } });
  assert.equal(r.status, 403);
});

test("mark notification as read", async () => {
  const list = await customer.req("/api/notifications");
  const first = list.json.data.items.find((n) => !n.isRead);
  const r = await customer.req(`/api/notifications/${first._id}`, { method: "PATCH" });
  assert.equal(r.status, 200);
  assert.equal(r.json.data.isRead, true);
  assert.equal((await other.req(`/api/notifications/${first._id}`, { method: "PATCH" })).status, 404);
});

test("admin overview and CSV export", async () => {
  const o = await admin.req("/api/admin/overview");
  assert.equal(o.status, 200);
  assert.ok(o.json.data.products >= 1);
  const csv = await admin.req("/api/admin/export?type=claims");
  assert.equal(csv.status, 200);
  assert.match(csv.headers.get("content-type"), /text\/csv/);
  assert.match(csv.json, /^Claim #,/);
});

test("public QR verification shows no personal data", async () => {
  const w = await customer.req("/api/warranties");
  const code = w.json.data[0].warrantyCode;
  const r = await anon.req(`/api/verify/${code}`);
  assert.equal(r.status, 200);
  assert.equal(r.json.data.ownerId, undefined);
  assert.match(r.json.data.product.serialNumber, /^•+/);
  assert.equal((await anon.req("/api/verify/WW-NOTREAL1")).status, 404);
});

test("cron endpoint requires the secret", async () => {
  assert.equal((await anon.req("/api/cron/reminders")).status, 401);
});

test("public sign-up cannot create an admin", async () => {
  const e = `x-${unique.toLowerCase()}@example.com`;
  await anon.req("/api/register", { method: "POST", body: { name: "Sneaky", email: e, password: "Passw0rd!", confirmPassword: "Passw0rd!", role: "admin" } });
  const c = new Client();
  assert.equal((await c.login(e, "Passw0rd!"))?.role, "customer");
});

test("warranty awaiting verification still gets an expiry reminder", async () => {
  // 12-month warranty bought ~11 months and 20 days ago, no invoice => pending verification, ends in ~10 days
  const bought = new Date(Date.now() - (365 - 10) * 864e5).toISOString().slice(0, 10);
  const p = await customer.req("/api/products", {
    method: "POST",
    body: { productName: "Pending Blender", brand: "Acme", model: "B", serialNumber: `B-${unique}`, purchaseDate: bought, warrantyMonths: 12 },
  });
  assert.equal(p.status, 201, JSON.stringify(p.json));
  assert.equal(p.json.data.warranty.verification, "pending");
  await customer.req("/dashboard"); // opening the dashboard generates due reminders
  const n = await customer.req("/api/notifications");
  assert.ok(
    n.json.data.items.some((x) => x.type === "reminder" && x.message.includes("Pending Blender")),
    "expected an expiry reminder for the unverified warranty"
  );
});

test("role changes apply to existing sessions immediately", async () => {
  const e = `role-${unique.toLowerCase()}@example.com`;
  await anon.req("/api/register", { method: "POST", body: { name: "Role Test", email: e, password: "Passw0rd!", confirmPassword: "Passw0rd!" } });
  const c = new Client();
  await c.login(e, "Passw0rd!");
  assert.equal((await c.req("/api/admin/overview")).status, 403);
  const id = (await admin.req(`/api/admin/users?q=${encodeURIComponent(e)}`)).json.data[0]._id;
  assert.equal((await admin.req(`/api/admin/users/${id}`, { method: "PATCH", body: { role: "admin" } })).status, 200);
  assert.equal((await c.req("/api/admin/overview")).status, 200, "promotion should apply without signing in again");
  assert.equal((await admin.req(`/api/admin/users/${id}`, { method: "PATCH", body: { role: "customer" } })).status, 200);
  assert.equal((await c.req("/api/admin/overview")).status, 403, "demotion should apply without signing in again");
});

test("deactivating a user ends their existing session", async () => {
  const e = `off-${unique.toLowerCase()}@example.com`;
  await anon.req("/api/register", { method: "POST", body: { name: "Deactivate Me", email: e, password: "Passw0rd!", confirmPassword: "Passw0rd!" } });
  const c = new Client();
  await c.login(e, "Passw0rd!");
  assert.equal((await c.req("/api/products")).status, 200);
  const id = (await admin.req(`/api/admin/users?q=${encodeURIComponent(e)}`)).json.data[0]._id;
  assert.equal((await admin.req(`/api/admin/users/${id}`, { method: "PATCH", body: { isActive: false } })).status, 200);
  assert.equal((await c.req("/api/products")).status, 401);
  const page = await c.req("/dashboard");
  assert.ok([302, 307].includes(page.status) && /\/login/.test(page.headers.get("location") ?? ""), "dashboard should send a disabled user to login");
  assert.equal(await new Client().login(e, "Passw0rd!"), undefined);
});
