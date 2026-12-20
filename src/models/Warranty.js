import mongoose, { Schema } from "mongoose";

const WarrantySchema = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    warrantyCode: { type: String, required: true, unique: true },
    type: { type: String, enum: ["standard", "extended"], default: "standard" },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true, index: true },
    durationMonths: { type: Number, required: true, min: 0, max: 240 },
    provider: { type: String, trim: true, maxlength: 120 },
    // Verification is a stored state; date-based status (active/expired/...) is computed on read.
    verification: { type: String, enum: ["pending", "verified", "rejected"], default: "pending" },
    terms: { type: String, trim: true, maxlength: 2000 },
    coverageNotes: { type: String, trim: true, maxlength: 1000 },
    reminderSentAt: Date,
  },
  { timestamps: true }
);

WarrantySchema.path("endDate").validate(function (value) {
  return !this.startDate || value >= this.startDate;
}, "Warranty end date cannot be earlier than the start date.");

export default mongoose.models.Warranty || mongoose.model("Warranty", WarrantySchema);
