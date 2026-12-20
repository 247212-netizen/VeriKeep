import { z } from "zod";
import { CLAIM_STATUSES, CLAIM_TYPES } from "@/lib/constants";

const attachment = z.object({
  name: z.string().trim().min(1).max(120),
  url: z.string().trim().max(1000).refine((v) => /^https?:\/\//i.test(v), "Must be an http(s) link"),
});

export const claimSchema = z.object({
  productId: z.string().regex(/^[a-f\d]{24}$/i, "Select a product"),
  claimType: z.enum(CLAIM_TYPES, { message: "Select a claim type" }),
  issueDescription: z.string().trim().min(15, "Please describe the issue (at least 15 characters)").max(2000),
  attachments: z.array(attachment).max(5).default([]),
});

export const claimReviewSchema = z.object({
  status: z.enum(CLAIM_STATUSES),
  customerMessage: z.string().trim().max(1000).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
  createServiceRequest: z.boolean().optional(),
});

export const claimReplySchema = z.object({
  message: z.string().trim().min(5, "Add a short reply").max(1000),
  attachments: z.array(attachment).max(5).default([]),
});
