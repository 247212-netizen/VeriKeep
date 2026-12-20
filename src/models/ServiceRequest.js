import mongoose, { Schema } from "mongoose";
import { SERVICE_STATUSES, SERVICE_TYPES } from "@/lib/constants";

const ServiceRequestSchema = new Schema(
  {
    requestNumber: { type: String, required: true, unique: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    claimId: { type: Schema.Types.ObjectId, ref: "Claim" },
    requestType: { type: String, enum: SERVICE_TYPES, required: true },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    preferredDate: Date,
    status: { type: String, enum: SERVICE_STATUSES, default: "requested", index: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User", index: true },
    scheduledAt: Date,
    completedAt: Date,
    serviceNotes: { type: String, trim: true, maxlength: 2000 },
    history: [
      {
        _id: false,
        status: String,
        note: String,
        by: { type: Schema.Types.ObjectId, ref: "User" },
        at: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.ServiceRequest || mongoose.model("ServiceRequest", ServiceRequestSchema);
