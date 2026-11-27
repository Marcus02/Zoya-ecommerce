import { Schema, models, model, Types } from "mongoose";

export interface ICartItem {
  productId: Types.ObjectId;
  size?: string;
  qty: number;
  priceSnapshot: number;
  titleSnapshot: string;
  imageSnapshot?: string;
}

export interface ICart {
  userId: Types.ObjectId;
  items: ICartItem[];
  updatedAt: Date;
  createdAt: Date;
}

const CartSchema = new Schema<ICart>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    items: [
      {
        productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
        size: { type: String, default: "" },
        qty: { type: Number, required: true, min: 1 },
        priceSnapshot: { type: Number, required: true },
        titleSnapshot: { type: String, required: true },
        imageSnapshot: { type: String },
      },
    ],
  },
  { timestamps: true }
);

export const Cart = models.Cart || model<ICart>("Cart", CartSchema);
