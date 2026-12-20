import mongoose, { Schema } from "mongoose";
import { ROLES, DEFAULT_REMINDER_DAYS } from "@/lib/constants";

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: "customer", index: true },
    phone: { type: String, trim: true, maxlength: 30 },
    address: { type: String, trim: true, maxlength: 200 },
    isActive: { type: Boolean, default: true },
    preferences: {
      reminderDays: { type: Number, default: DEFAULT_REMINDER_DAYS, min: 1, max: 180 },
      emailNotifications: { type: Boolean, default: true },
    },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", UserSchema);
