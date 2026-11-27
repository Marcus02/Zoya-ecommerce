import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/require-auth";
import { Wishlist } from "@/models/Wishlist";
import { Product } from "@/models/Product";

export async function GET() {
  const auth = await requireSession(["user", "admin", "seller"]);
  if (auth.error || !auth.session) return auth.error!;

  await connectDB();
  let list = await Wishlist.findOne({ userId: auth.session.sub });
  if (!list) list = await Wishlist.create({ userId: auth.session.sub, productIds: [] });
  const products = await Product.find({ _id: { $in: list.productIds }, status: "live" }).lean();
  return NextResponse.json({ wishlist: list, products });
}

export async function POST(request: Request) {
  const auth = await requireSession(["user", "admin", "seller"]);
  if (auth.error || !auth.session) return auth.error!;

  const { productId } = await request.json();
  await connectDB();
  let list = await Wishlist.findOne({ userId: auth.session.sub });
  if (!list) list = await Wishlist.create({ userId: auth.session.sub, productIds: [] });
  if (!list.productIds.some((id: unknown) => String(id) === String(productId))) {
    list.productIds.push(productId);
    await list.save();
  }
  return NextResponse.json({ wishlist: list });
}

export async function DELETE(request: Request) {
  const auth = await requireSession(["user", "admin", "seller"]);
  if (auth.error || !auth.session) return auth.error!;

  const { productId } = await request.json();
  await connectDB();
  const list = await Wishlist.findOne({ userId: auth.session.sub });
  if (list) {
    list.productIds = list.productIds.filter(
      (id: unknown) => String(id) !== String(productId)
    );
    await list.save();
  }
  return NextResponse.json({ ok: true });
}
