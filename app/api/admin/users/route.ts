import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/require-auth";
import { User } from "@/models/User";

export async function GET() {
  const { error } = await requireSession(["admin"]);
  if (error) return error;

  await connectDB();
  const users = await User.find({ role: "user" })
    .select("name email phone isActive createdAt")
    .sort({ createdAt: -1 })
    .lean();
  return NextResponse.json({ users });
}

export async function PATCH(request: Request) {
  const { error } = await requireSession(["admin"]);
  if (error) return error;

  try {
    const body = await request.json();
    await connectDB();
    const user = await User.findByIdAndUpdate(
      body.id,
      { isActive: !!body.isActive },
      { new: true }
    ).select("name email phone isActive");
    if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ user });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
