import { z } from "zod";
import { PRODUCT_CATEGORIES } from "@/lib/constants";

const dateString = z
  .string()
  .min(1, "Date is required")
  .refine((v) => !Number.isNaN(Date.parse(v)), "Enter a valid date");

const optionalUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v === "" || /^https?:\/\//i.test(v), "Must be a valid http(s) link")
  .optional();

export const productSchema = z.object({
  productName: z.string().trim().min(2, "Product name is required").max(120),
  brand: z.string().trim().min(1, "Brand is required").max(80),
  model: z.string().trim().min(1, "Model is required").max(80),
  category: z.enum(PRODUCT_CATEGORIES).default("Other"),
  serialNumber: z
    .string()
    .trim()
    .min(3, "Serial number is required")
    .max(80)
    .regex(/^[A-Za-z0-9\-_/.]+$/, "Use letters, numbers, - _ / . only"),
  purchaseDate: dateString.refine((v) => new Date(v) <= new Date(), "Purchase date cannot be in the future"),
  seller: z.string().trim().max(120).optional().or(z.literal("")),
  purchasePrice: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().min(0, "Price cannot be negative").max(10_000_000).optional()
  ),
  invoiceUrl: optionalUrl,
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  // Warranty details captured at registration
  warrantyMonths: z.coerce.number().int().min(0).max(240).default(12),
  warrantyProvider: z.string().trim().max(120).optional().or(z.literal("")),
  coverageNotes: z.string().trim().max(1000).optional().or(z.literal("")),
});

// On update the serial number / brand are locked (they identify the item); other fields may change.
export const productUpdateSchema = productSchema
  .pick({ productName: true, model: true, category: true, seller: true, purchasePrice: true, invoiceUrl: true, notes: true })
  .partial();

export const warrantyAdminSchema = z
  .object({
    startDate: dateString.optional(),
    endDate: dateString.optional(),
    verification: z.enum(["pending", "verified", "rejected"]).optional(),
    terms: z.string().trim().max(2000).optional(),
    coverageNotes: z.string().trim().max(1000).optional(),
  })
  .refine((d) => !d.startDate || !d.endDate || new Date(d.endDate) >= new Date(d.startDate), {
    path: ["endDate"],
    message: "End date cannot be earlier than start date",
  });

export const extendWarrantySchema = z.object({
  months: z.coerce.number().int().min(1).max(120),
  provider: z.string().trim().max(120).optional(),
  terms: z.string().trim().max(2000).optional(),
});
