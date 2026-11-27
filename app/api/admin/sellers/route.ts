import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/require-auth";
import { SellerProfile } from "@/models/SellerProfile";
import { User } from "@/models/User";

export async function GET() {
  const { error } = await requireSession(["admin"]);
  if (error) return error;

  await connectDB();
  const sellers = await SellerProfile.find()
    .populate("userId", "name email phone isActive")
    .sort({ createdAt: -1 })
    .lean();
  return NextResponse.json({ sellers });
}

export async function PATCH(request: Request) {
  const { error } = await requireSession(["admin"]);
  if (error) return error;

  try {
    const body = await request.json();
    await connectDB();
    const seller = await SellerProfile.findById(body.id);
    if (!seller) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (body.approvalStatus) seller.approvalStatus = body.approvalStatus;
    if (body.commissionRate !== undefined) {
      seller.commissionRate = Number(body.commissionRate);
    }
    await seller.save();

    if (body.approvalStatus === "suspended" || body.approvalStatus === "rejected") {
      await User.findByIdAndUpdate(seller.userId, {
        isActive: body.approvalStatus !== "suspended",
      });
    }

    return NextResponse.json({ seller });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
