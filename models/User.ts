import { Schema, models, model } from "mongoose";

export type UserRole = "user" | "seller" | "admin";
export type AuthProvider = "credentials" | "google" | "github";

export interface IAddressBook {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface IUser {
  name: string;
  email: string;
  passwordHash?: string;
  role: UserRole;
  authProvider?: AuthProvider;
  googleId?: string;
  githubId?: string;
  phone?: string;
  avatar?: string;
  addresses: IAddressBook[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String },
    role: {
      type: String,
      enum: ["user", "seller", "admin"],
      required: true,
      index: true,
    },
    authProvider: {
      type: String,
      enum: ["credentials", "google", "github"],
      default: "credentials",
    },
    googleId: { type: String, index: true, sparse: true },
    githubId: { type: String, index: true, sparse: true },
    phone: { type: String, trim: true },
    avatar: { type: String },
    addresses: [
      {
        fullName: String,
        phone: String,
        line1: String,
        line2: String,
        city: String,
        state: String,
        postalCode: String,
        country: { type: String, default: "India" },
        isDefault: { type: Boolean, default: false },
      },
    ],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const User = models.User || model<IUser>("User", UserSchema);
