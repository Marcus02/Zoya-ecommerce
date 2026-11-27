import { Schema, models, model, Types } from "mongoose";

export type ProductStatus = "draft" | "pending" | "live" | "rejected";

export interface IProductSize {
  label: string;
  stock: number;
}

export interface IProductVariant {
  name: string;
  sku?: string;
  price?: number;
  stock?: number;
}

export interface IProduct {
  sellerId?: Types.ObjectId | null;
  title: string;
  slug: string;
  description: string;
  images: string[];
  categoryId?: Types.ObjectId | null;
  sizes: IProductSize[];
  variants: IProductVariant[];
  price: number;
  compareAtPrice?: number;
  stock: number;
  sku?: string;
  tags: string[];
  status: ProductStatus;
  ratingsAvg: number;
  ratingsCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    sellerId: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, required: true },
    images: { type: [String], default: [] },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", default: null, index: true },
    sizes: [
      {
        label: { type: String, required: true, trim: true },
        stock: { type: Number, required: true, min: 0, default: 0 },
      },
    ],
    variants: [
      {
        name: String,
        sku: String,
        price: Number,
        stock: Number,
      },
    ],
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    sku: { type: String },
    tags: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["draft", "pending", "live", "rejected"],
      default: "draft",
      index: true,
    },
    ratingsAvg: { type: Number, default: 0 },
    ratingsCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Product =
  models.Product || model<IProduct>("Product", ProductSchema);

export function totalStockFromSizes(sizes?: { stock?: number }[]) {
  if (!sizes?.length) return 0;
  return sizes.reduce((sum, s) => sum + Number(s.stock || 0), 0);
}
