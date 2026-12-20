# VeriKeep – Smart Digital Warranty & Product Care Platform

VeriKeep is a full-stack web app where customers register products, keep digital
warranty cards, track expiry dates, submit warranty claims and request repairs.
Administrators review claims, manage warranties and run the service queue.

Built with **Next.js 16 (App Router, JavaScript/JSX)**, **React 19**, **Tailwind CSS 4**,
**MongoDB Atlas + Mongoose**, **Auth.js (next-auth v5)**, **Zod**, **Recharts** and **Lucide** icons.
Ready to deploy on **Vercel**.

## Colour theme (60 / 30 / 10)

| Share | Colour | Used for |
|---|---|---|
| 60% | Off-white `#FAF6EC` / `#FFFDF8` (`cream-*`) | Page background, cards, surfaces |
| 30% | Golden `#C2951F` family (`gold-*`) | Sidebar, headings, borders, icons, warranty card |
| 10% | Orange `#EA580C` (`accent-*`) | Primary buttons, active nav marker, unread badges, links |

Tokens live in `src/app/globals.css` (`@theme`), with shared classes such as `btn-primary`, `card`, `input`.

## Getting started

```bash
npm install
cp .env.example .env.local      # then fill in MONGODB_URI and AUTH_SECRET
npx auth secret                 # or: openssl rand -base64 33  → AUTH_SECRET
npm run seed                    # creates demo accounts and sample data
npm run dev                     # http://localhost:3000
```

### Demo accounts (from `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | admin@verikeep.app | Admin12345 |
| Service staff | tech@verikeep.app | Staff12345 |
| Customer | demo@verikeep.app | Demo12345 |

Change these before going live. `npm run seed -- --reset` wipes the database first.

### Environment variables

| Name | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | yes | MongoDB Atlas connection string |
| `AUTH_SECRET` | yes | Auth.js session encryption secret |
| `AUTH_URL` | recommended | Public site URL (used in QR verification links) |
| `BLOB_READ_WRITE_TOKEN` | optional | Enables invoice/evidence uploads via Vercel Blob. Without it, users paste links. |
| `CRON_SECRET` | optional | Protects the daily expiry-reminder job |

## Features

- **Accounts & roles**: register, sign in, sign out, profile, password change. Roles: customer, admin, service staff. bcrypt password hashing, JWT sessions, login and claim rate limiting.
- **Customer dashboard**: product, active, expiring-soon and open-claim counts; recent claims, service updates and reminders.
- **Products**: register with serial, purchase date, seller, price and invoice; edit; remove (archives when history exists). Serial numbers are unique per brand across the platform.
- **Digital warranty cards**: start/end dates, live status, days left, coverage bar, terms, printable card and a **QR code** that opens a public verification page (`/verify/WW-XXXXXXXX`) with no personal data.
- **Warranty status** (computed on the server in `src/lib/warrantyStatus.js`): Not Yet Active, Active, Expiring Soon (within the user's reminder window), Expired, Pending Verification. The end date is inclusive.
- **Claims**: eligibility checked on the server, one open claim per product, evidence attachments, status timeline, "Needs More Information" reply flow. Statuses: Submitted, Under Review, Needs More Information, Approved, Rejected, Resolved, with enforced transitions.
- **Service requests**: repair, maintenance, inspection and more; customers can cancel; admins assign technicians and schedule; staff update their own assignments. Approving a claim can create a linked repair request.
- **Notifications**: in-app alerts for claim, service and warranty changes, plus expiry reminders (generated on dashboard visit and by a daily schedule). Mark read, mark all read, delete.
- **Admin**: overview stats and charts, claim review with internal notes, product and warranty management (verify, reject, correct dates, add extended warranty), service queue, user management (roles, deactivate), reports with CSV export and an audit log of admin actions.

## Project structure

```
src/
  app/
    (auth)/login, (auth)/register     Sign-in and sign-up
    dashboard/…                       Customer area
    admin/…                           Admin and staff area
    verify/[code]                     Public QR verification page
    api/…                             REST route handlers
  components/                         UI (AppShell, WarrantyCard, DataTable, forms/…)
  models/                             Mongoose models
  services/                           Business logic (products, warranties, claims, services, stats)
  validations/                        Zod schemas shared by client and server
  lib/                                DB connection, auth helpers, API helpers, utils
  auth.js, auth.config.js, proxy.js   Auth.js setup and route protection
scripts/seed.mjs                      Demo data
tests/                                Unit and end-to-end API tests
```

## API

All responses use `{ success: true, data }` or `{ success: false, message, errors? }`.

| Endpoint | Method | Who | Purpose |
|---|---|---|---|
| `/api/register` | POST | public | Create a customer account |
| `/api/auth/*` | | public | Auth.js sign-in / session |
| `/api/products` | GET, POST | customer, admin | List own products (admin: all) / register product |
| `/api/products/[id]` | GET, PUT, DELETE | owner, admin | Read / update / remove product |
| `/api/warranties` | GET | signed in | List warranties with computed status |
| `/api/warranties/[id]` | GET | owner, admin | Warranty card details |
| `/api/claims` | GET, POST | customer (POST), admin | List / submit claims (filters: status, from, to) |
| `/api/claims/[id]` | GET | owner, admin | Claim details (internal notes hidden from customers) |
| `/api/claims/[id]/reply` | POST | owner | Answer a "needs more information" request |
| `/api/admin/claims/[id]` | PATCH | admin | Review claim, optionally create repair request |
| `/api/services` | GET, POST | signed in | List (customer: own, staff: assigned) / create |
| `/api/services/[id]` | PATCH | owner, staff, admin | Cancel / update status, schedule, notes, assignment |
| `/api/notifications` | GET, PATCH | signed in | List / mark all read |
| `/api/notifications/[id]` | PATCH, DELETE | owner | Mark read / delete |
| `/api/profile` | GET, PATCH | signed in | Profile and reminder preferences |
| `/api/profile/password` | POST | signed in | Change password |
| `/api/uploads` | POST | signed in | Upload JPG/PNG/WEBP/PDF ≤ 4 MB to Vercel Blob |
| `/api/admin/overview` | GET | admin | Dashboard statistics |
| `/api/admin/users`, `/api/admin/users/[id]` | GET, PATCH | admin | List users / change role or status |
| `/api/admin/warranties/[id]` | PATCH | admin | Verify, reject, correct dates/terms |
| `/api/admin/warranties/[id]/extend` | POST | admin | Add extended warranty |
| `/api/admin/export?type=claims\|services\|warranties\|products` | GET | admin | CSV export (status, from, to) |
| `/api/verify/[code]` | GET | public | Non-personal warranty verification |
| `/api/cron/reminders` | GET | scheduler | Daily expiry reminders (`Authorization: Bearer CRON_SECRET`) |

## Testing

```bash
npm test                        # unit tests for warranty status and eligibility rules
npm run seed && npm run build && npm start
npm run test:e2e                # 26 end-to-end API tests (report section 15 test plan)
```

The end-to-end suite covers sign-up and duplicate emails, wrong passwords, unauthenticated access,
product registration and duplicate serials, cross-customer access, claim eligibility (including expired
warranties), admin-only actions, status transitions, service assignment rules, notifications,
CSV export, QR verification privacy and role escalation on sign-up.

## Deploying to Vercel

1. Push the project to GitHub (`.env.local` is git-ignored).
2. Import it in Vercel and add `MONGODB_URI`, `AUTH_SECRET`, `AUTH_URL` (your production URL) and `CRON_SECRET`.
   Optionally connect a Vercel Blob store for uploads.
3. In MongoDB Atlas, allow connections from Vercel (Network Access).
4. Deploy, then run `npm run seed` once against the production database to create the admin account
   (or register normally and promote yourself to admin in the database).

`vercel.json` schedules the daily reminder job at 08:00 UTC.
