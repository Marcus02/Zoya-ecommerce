import { Schema, models, model, Types } from "mongoose";

export type SellerApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

export interface ISellerProfile {
  userId: Types.ObjectId;
  storeName: string;
  slug: string;
  description?: string;
  approvalStatus: SellerApprovalStatus;
  commissionRate: number;
  createdAt: Date;
  updatedAt: Date;
}

const SellerProfileSchema = new Schema<ISellerProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    storeName: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, trim: true },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected", "suspended"],
      default: "pending",
      index: true,
    },
    commissionRate: { type: Number, default: 10 },
  },
  { timestamps: true }
);

export const SellerProfile =
  models.SellerProfile ||
  model<ISellerProfile>("SellerProfile", SellerProfileSchema);

export function slugifyStoreName(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}
