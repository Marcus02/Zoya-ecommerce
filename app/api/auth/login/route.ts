import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import {
  createSessionToken,
  dashboardPathForRole,
  setSessionCookie,
} from "@/lib/auth";
import { User, type UserRole } from "@/models/User";
import { SellerProfile } from "@/models/SellerProfile";

type LoginBody = {
  email?: string;
  password?: string;
  expectedRole?: UserRole;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as LoginBody;
    const email = body.email?.trim().toLowerCase();
    const password = body.password;
    const expectedRole = body.expectedRole;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findOne({ email });

    if (!user || !user.isActive || !user.passwordHash) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (expectedRole && user.role !== expectedRole) {
      return NextResponse.json(
        { error: `This portal is for ${expectedRole} accounts only.` },
        { status: 403 }
      );
    }

    if (user.role === "seller") {
      const profile = await SellerProfile.findOne({ userId: user._id }).lean();
      if (profile?.approvalStatus === "suspended") {
        return NextResponse.json(
          { error: "Your seller account has been suspended." },
          { status: 403 }
        );
      }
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
    });
  } catch (error) {
    console.error("login error", error);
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
          : "Unable to sign in right now.",
      },
      { status: 500 }
    );
  }
}
