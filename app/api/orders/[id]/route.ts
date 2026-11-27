import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/require-auth";
import { Order } from "@/models/Order";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  const auth = await requireSession(["admin", "seller"]);
  if (auth.error || !auth.session) return auth.error!;
  const { id } = await ctx.params;

  try {
    const body = await request.json();
    await connectDB();
    const order = await Order.findById(id);
    if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (auth.session.role === "seller") {
      const owns = order.items.some(
        (i: { sellerId?: unknown }) => String(i.sellerId) === auth.session!.sub
      );
      if (!owns) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (body.orderStatus) order.orderStatus = body.orderStatus;
    if (body.paymentStatus && auth.session.role === "admin") {
      order.paymentStatus = body.paymentStatus;
    }
    if (body.trackingNumber !== undefined) order.trackingNumber = body.trackingNumber;
    await order.save();
    return NextResponse.json({ order });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
