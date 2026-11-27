import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/require-auth";
import { Cart } from "@/models/Cart";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { Coupon } from "@/models/Coupon";

export async function GET(request: Request) {
  const auth = await requireSession(["user", "admin", "seller"]);
  if (auth.error || !auth.session) return auth.error!;

  await connectDB();
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");

  if (auth.session.role === "admin" && scope === "all") {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ orders });
  }

  if (auth.session.role === "seller") {
    const orders = await Order.find({ "items.sellerId": auth.session.sub })
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ orders });
  }

  const orders = await Order.find({ userId: auth.session.sub }).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const auth = await requireSession(["user", "admin", "seller"]);
  if (auth.error || !auth.session) return auth.error!;

  try {
    const body = await request.json();
    const address = body.shippingAddress;
    if (!address?.fullName || !address?.phone || !address?.line1 || !address?.city) {
      return NextResponse.json({ error: "Complete shipping address required" }, { status: 400 });
    }

    await connectDB();
    const cart = await Cart.findOne({ userId: auth.session.sub });
    if (!cart || cart.items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const items = [];
    let subtotal = 0;
    const splitMap = new Map<string, number>();

    for (const line of cart.items) {
      const product = await Product.findById(line.productId);
      if (!product || product.status !== "live") {
        return NextResponse.json(
          { error: `${line.titleSnapshot} is unavailable` },
          { status: 400 }
        );
      }

      const size = String(line.size || "").toUpperCase();
      const hasSizes = Array.isArray(product.sizes) && product.sizes.length > 0;

      if (hasSizes) {
        const sizeRow = product.sizes.find(
          (s: { label: string }) => String(s.label).toUpperCase() === size
        );
        if (!sizeRow || Number(sizeRow.stock) < line.qty) {
          return NextResponse.json(
            { error: `${line.titleSnapshot} (${size || "size"}) is out of stock` },
            { status: 400 }
          );
        }
        sizeRow.stock = Number(sizeRow.stock) - line.qty;
        product.stock = product.sizes.reduce(
          (sum: number, s: { stock?: number }) => sum + Number(s.stock || 0),
          0
        );
      } else if (product.stock < line.qty) {
        return NextResponse.json(
          { error: `${line.titleSnapshot} is out of stock` },
          { status: 400 }
        );
      } else {
        product.stock -= line.qty;
      }

      const price = product.price;
      subtotal += price * line.qty;
      const sellerKey = product.sellerId ? String(product.sellerId) : "platform";
      splitMap.set(sellerKey, (splitMap.get(sellerKey) || 0) + price * line.qty);

      items.push({
        productId: product._id,
        sellerId: product.sellerId || null,
        title: product.title,
        image: product.images?.[0] || "",
        size,
        qty: line.qty,
        price,
      });

      await product.save();
    }

    let discount = 0;
    if (body.couponCode) {
      const coupon = await Coupon.findOne({
        code: String(body.couponCode).toUpperCase(),
        isActive: true,
      });
      if (coupon && coupon.usedCount < coupon.maxUses && subtotal >= coupon.minOrder) {
        discount =
          coupon.type === "percent"
            ? Math.round((subtotal * coupon.value) / 100)
            : coupon.value;
        coupon.usedCount += 1;
        await coupon.save();
      }
    }

    const shippingFee = subtotal >= 1999 ? 0 : 99;
    const total = Math.max(0, subtotal + shippingFee - discount);
    const paymentMethod = body.paymentMethod === "pay_later" ? "pay_later" : "cod";

    const order = await Order.create({
      userId: auth.session.sub,
      items,
      shippingAddress: { ...address, country: address.country || "India" },
      subtotal,
      shippingFee,
      discount,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === "cod" ? "pending" : "pending",
      orderStatus: "processing",
      sellerSplits: Array.from(splitMap.entries()).map(([key, amount]) => ({
        sellerId: key === "platform" ? null : key,
        amount,
      })),
      notes: body.notes || "",
    });

    cart.items = [];
    await cart.save();

    return NextResponse.json({ order }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to place order" }, { status: 500 });
  }
}
