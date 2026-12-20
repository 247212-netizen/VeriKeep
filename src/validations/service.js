import { z } from "zod";
import { SERVICE_STATUSES, SERVICE_TYPES } from "@/lib/constants";

export const serviceSchema = z.object({
  productId: z.string().regex(/^[a-f\d]{24}$/i, "Select a product"),
  requestType: z.enum(SERVICE_TYPES, { message: "Select a request type" }),
  description: z.string().trim().min(10, "Describe the problem (at least 10 characters)").max(2000),
  preferredDate: z
    .string()
    .optional()
    .refine((v) => !v || !Number.isNaN(Date.parse(v)), "Enter a valid date"),
});

export const serviceUpdateSchema = z.object({
  status: z.enum(SERVICE_STATUSES).optional(),
  assignedTo: z.string().regex(/^[a-f\d]{24}$/i).nullable().optional(),
  scheduledAt: z
    .string()
    .optional()
    .refine((v) => !v || !Number.isNaN(Date.parse(v)), "Enter a valid date"),
  serviceNotes: z.string().trim().max(2000).optional(),
});
