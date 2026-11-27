import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import {
  createSessionToken,
  dashboardPathForRole,
  setSessionCookie,
} from "@/lib/auth";
import { User, type UserRole } from "@/models/User";
import { SellerProfile, slugifyStoreName } from "@/models/SellerProfile";

type SignupBody = {
  name?: string;
  email?: string;
  password?: string;
  phone?: string;
  role?: UserRole;
  storeName?: string;
};

const ALLOWED_ROLES: UserRole[] = ["user", "seller"];

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SignupBody;
    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();
    const password = body.password;
    const phone = body.phone?.trim();
    const role = body.role ?? "user";
    const storeName = body.storeName?.trim();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    if (role === "admin") {
      return NextResponse.json(
        { error: "Master Admin signup is disabled." },
        { status: 403 }
      );
    }

    if (!ALLOWED_ROLES.includes(role)) {
      return NextResponse.json({ error: "Invalid role." }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    if (role === "seller" && !storeName) {
      return NextResponse.json(
        { error: "Store name is required for seller signup." },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role,
      phone,
      isActive: true,
    });

    if (role === "seller" && storeName) {
      let slug = slugifyStoreName(storeName) || `store-${user._id}`;
      const slugTaken = await SellerProfile.findOne({ slug }).lean();
      if (slugTaken) slug = `${slug}-${String(user._id).slice(-6)}`;

      await SellerProfile.create({
        userId: user._id,
        storeName,
        slug,
        approvalStatus: "pending",
      });
    }

    const token = await createSessionToken({
      sub: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
    });
    await setSessionCookie(token);

    return NextResponse.json({
      ok: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      redirectTo: dashboardPathForRole(user.role),
      message:
        role === "seller"
          ? "Seller account created. Awaiting Master Admin approval."
          : undefined,
    });
  } catch (error) {
    console.error("signup error", error);
    const message = String(error instanceof Error ? error.message : error);
    const isDbBlocked =
      message.includes("whitelist") ||
      message.includes("Could not connect") ||
      message.includes("ServerSelection") ||
      message.includes("ReplicaSetNoPrimary");

    return NextResponse.json(
      {
        error: isDbBlocked
          ? "Cannot reach MongoDB Atlas. Whitelist your IP in Atlas → Network Access (or allow 0.0.0.0/0 for local dev), then try again."
          : "Unable to create account right now.",
      },
      { status: 500 }
    );
  }
}
