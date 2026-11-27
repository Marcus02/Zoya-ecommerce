import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/require-auth";
import { Coupon } from "@/models/Coupon";

export async function GET() {
  const { error } = await requireSession(["admin"]);
  if (error) return error;
  await connectDB();
  const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json({ coupons });
}

export async function POST(request: Request) {
  const { error } = await requireSession(["admin"]);
  if (error) return error;

  try {
    const body = await request.json();
    await connectDB();
    const coupon = await Coupon.create({
      code: String(body.code || "").toUpperCase().trim(),
      type: body.type === "fixed" ? "fixed" : "percent",
      value: Number(body.value),
      minOrder: Number(body.minOrder || 0),
      maxUses: Number(body.maxUses || 1000),
      isActive: body.isActive !== false,
      expiresAt: body.expiresAt || undefined,
    });
    return NextResponse.json({ coupon }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create coupon" }, { status: 500 });
  }
}
