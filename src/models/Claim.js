import mongoose, { Schema } from "mongoose";
import { CLAIM_STATUSES, CLAIM_TYPES } from "@/lib/constants";

const HistorySchema = new Schema(
  {
    status: { type: String, enum: CLAIM_STATUSES },
    note: String,
    byRole: String,
    by: { type: Schema.Types.ObjectId, ref: "User" },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ClaimSchema = new Schema(
  {
    claimNumber: { type: String, required: true, unique: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    warrantyId: { type: Schema.Types.ObjectId, ref: "Warranty", required: true },
    claimType: { type: String, enum: CLAIM_TYPES, required: true },
    issueDescription: { type: String, required: true, trim: true, maxlength: 2000 },
    attachments: [{ name: String, url: String }],
    status: { type: String, enum: CLAIM_STATUSES, default: "submitted", index: true },
    eligibility: {
      warrantyStatus: String,
      eligible: Boolean,
      note: String,
    },
    customerMessage: { type: String, trim: true, maxlength: 1000 }, // visible to customer
    adminNotes: { type: String, trim: true, maxlength: 2000 }, // internal only
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    submittedAt: { type: Date, default: Date.now, index: true },
    reviewedAt: Date,
    history: [HistorySchema],
  },
  { timestamps: true }
);

export default mongoose.models.Claim || mongoose.model("Claim", ClaimSchema);
