import mongoose, { Schema } from "mongoose";

const ProductSchema = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    productName: { type: String, required: true, trim: true, maxlength: 120 },
    brand: { type: String, required: true, trim: true, maxlength: 80 },
    model: { type: String, required: true, trim: true, maxlength: 80 },
    category: { type: String, trim: true, default: "Other" },
    serialNumber: { type: String, required: true, trim: true, uppercase: true, maxlength: 80 },
    purchaseDate: { type: Date, required: true },
    seller: { type: String, trim: true, maxlength: 120 },
    purchasePrice: { type: Number, min: 0 },
    invoiceUrl: { type: String, trim: true },
    notes: { type: String, trim: true, maxlength: 500 },
    isArchived: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

// Uniqueness policy: a serial number is unique per brand across the whole platform,
// so the same physical item cannot be registered twice by different people.
ProductSchema.index({ brand: 1, serialNumber: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });
ProductSchema.index({ productName: "text", brand: "text", model: "text", serialNumber: "text" });

export default mongoose.models.Product || mongoose.model("Product", ProductSchema);
