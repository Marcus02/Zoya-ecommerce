import { Schema, models, model, Types } from "mongoose";

export interface ICategory {
  name: string;
  slug: string;
  parentId?: Types.ObjectId | null;
  image?: string;
  description?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    parentId: { type: Schema.Types.ObjectId, ref: "Category", default: null },
    image: { type: String },
    description: { type: String },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Category =
  models.Category || model<ICategory>("Category", CategorySchema);
