import mongoose, { Schema } from "mongoose";

const NotificationSchema = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, maxlength: 140 },
    message: { type: String, required: true, maxlength: 500 },
    type: { type: String, enum: ["claim", "service", "warranty", "reminder", "system"], default: "system" },
    relatedRecordId: { type: Schema.Types.ObjectId },
    link: String,
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

NotificationSchema.index({ ownerId: 1, createdAt: -1 });

export default mongoose.models.Notification || mongoose.model("Notification", NotificationSchema);
