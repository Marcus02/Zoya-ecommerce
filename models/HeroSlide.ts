import { Schema, models, model } from "mongoose";

export interface IHeroSlide {
  image: string;
  title?: string;
  subtitle?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const HeroSlideSchema = new Schema<IHeroSlide>(
  {
    image: { type: String, required: true },
    title: { type: String, default: "" },
    subtitle: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const HeroSlide =
  models.HeroSlide || model<IHeroSlide>("HeroSlide", HeroSlideSchema);
