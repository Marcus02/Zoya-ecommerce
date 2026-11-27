import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/require-auth";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";

async function getOrCreateCart(userId: string) {
  let cart = await Cart.findOne({ userId });
  if (!cart) cart = await Cart.create({ userId, items: [] });
  return cart;
}

function sameLine(
  item: { productId: unknown; size?: string },
  productId: string,
  size: string
) {
  return String(item.productId) === String(productId) && String(item.size || "") === size;
}

export async function GET() {
  const auth = await requireSession(["user", "admin", "seller"]);
  if (auth.error || !auth.session) return auth.error!;

  await connectDB();
  const cart = await getOrCreateCart(auth.session.sub);
  return NextResponse.json({ cart });
}

export async function POST(request: Request) {
  const auth = await requireSession(["user", "admin", "seller"]);
  if (auth.error || !auth.session) return auth.error!;

  try {
    const body = await request.json();
    const productId = body.productId;
    const qty = Math.max(1, Number(body.qty || 1));
    const size = String(body.size || "").trim().toUpperCase();

    if (!productId) {
      return NextResponse.json({ error: "productId required" }, { status: 400 });
    }

    await connectDB();
    const product = await Product.findById(productId);
    if (!product || product.status !== "live" || !product.isActive) {
      return NextResponse.json({ error: "Product unavailable" }, { status: 404 });
    }

    const hasSizes = Array.isArray(product.sizes) && product.sizes.length > 0;
    if (hasSizes && !size) {
      return NextResponse.json({ error: "Please select a size" }, { status: 400 });
    }

    let available = product.stock;
    if (hasSizes) {
      const sizeRow = product.sizes.find(
        (s: { label: string }) => String(s.label).toUpperCase() === size
      );
      if (!sizeRow) {
        return NextResponse.json({ error: "Invalid size" }, { status: 400 });
      }
      available = Number(sizeRow.stock || 0);
    }

    if (available < qty) {
      return NextResponse.json({ error: "Not enough stock for this size" }, { status: 400 });
    }

    const cart = await getOrCreateCart(auth.session.sub);
    const existing = cart.items.find((i: { productId: unknown; size?: string }) =>
      sameLine(i, productId, size)
    );

    if (existing) {
      const nextQty = existing.qty + qty;
      if (nextQty > available) {
        return NextResponse.json({ error: "Not enough stock for this size" }, { status: 400 });
      }
      existing.qty = nextQty;
      existing.priceSnapshot = product.price;
    } else {
      cart.items.push({
        productId: product._id,
        size,
        qty,
        priceSnapshot: product.price,
        titleSnapshot: product.title,
        imageSnapshot: product.images?.[0] || "",
      });
    }

    await cart.save();
    return NextResponse.json({ cart });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update cart" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireSession(["user", "admin", "seller"]);
  if (auth.error || !auth.session) return auth.error!;

  try {
    const body = await request.json();
    const productId = String(body.productId || "");
    const size = String(body.size || "").trim().toUpperCase();
    const qty = Number(body.qty);

    await connectDB();
    const cart = await getOrCreateCart(auth.session.sub);
    const item = cart.items.find((i: { productId: unknown; size?: string }) =>
      sameLine(i, productId, size)
    );
    if (!item) return NextResponse.json({ error: "Item not found" }, { status: 404 });

    if (qty <= 0) {
      cart.items = cart.items.filter(
        (i: { productId: unknown; size?: string }) => !sameLine(i, productId, size)
      );
    } else {
      item.qty = qty;
    }
    await cart.save();
    return NextResponse.json({ cart });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireSession(["user", "admin", "seller"]);
  if (auth.error || !auth.session) return auth.error!;

  try {
    const body = await request.json().catch(() => ({}));
    const productId = String(body.productId || "");
    const size = String(body.size || "").trim().toUpperCase();
    await connectDB();
    const cart = await getOrCreateCart(auth.session.sub);
    if (body.clear) cart.items = [];
    else if (productId) {
      cart.items = cart.items.filter(
        (i: { productId: unknown; size?: string }) => !sameLine(i, productId, size)
      );
    }
    await cart.save();
    return NextResponse.json({ cart });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
