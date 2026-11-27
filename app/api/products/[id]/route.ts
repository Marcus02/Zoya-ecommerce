import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/require-auth";
import { slugify } from "@/lib/slug";
import { Product, totalStockFromSizes } from "@/models/Product";
import { normalizeSizes } from "@/lib/sizes";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    await connectDB();
    const filter = mongoose.isValidObjectId(id)
      ? { $or: [{ _id: id }, { slug: id }] }
      : { slug: id };
    const product = await Product.findOne(filter)
      .populate("categoryId", "name slug")
      .lean();
    if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ product });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PUT(request: Request, ctx: Ctx) {
  const auth = await requireSession(["admin", "seller"]);
  if (auth.error || !auth.session) return auth.error!;
  const { id } = await ctx.params;

  try {
    await connectDB();
    const existing = await Product.findById(id);
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (
      auth.session.role === "seller" &&
      String(existing.sellerId) !== auth.session.sub
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    if (body.title) existing.title = String(body.title).trim();
    if (body.slug || body.title) existing.slug = slugify(body.slug || body.title);
    if (body.description !== undefined) existing.description = body.description;
    if (body.price !== undefined) existing.price = Number(body.price);
    if (body.compareAtPrice !== undefined) {
      existing.compareAtPrice = body.compareAtPrice ? Number(body.compareAtPrice) : undefined;
    }
    if (body.sku !== undefined) existing.sku = body.sku;
    if (body.images !== undefined) existing.images = body.images;
    if (body.categoryId !== undefined) existing.categoryId = body.categoryId || null;
    if (body.tags !== undefined) existing.tags = body.tags;
    if (body.variants !== undefined) existing.variants = body.variants;
    if (body.sizes !== undefined) {
      existing.sizes = normalizeSizes(body.sizes);
      existing.stock = totalStockFromSizes(existing.sizes);
    } else if (body.stock !== undefined) {
      existing.stock = Number(body.stock);
    }
    if (body.isActive !== undefined) existing.isActive = !!body.isActive;

    if (body.status !== undefined) {
      if (auth.session.role === "admin") {
        existing.status = body.status;
      } else if (body.status === "draft" || body.status === "pending") {
        existing.status = body.status;
      }
    }

    await existing.save();
    return NextResponse.json({ product: existing });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, ctx: Ctx) {
  const auth = await requireSession(["admin", "seller"]);
  if (auth.error || !auth.session) return auth.error!;
  const { id } = await ctx.params;

  try {
    await connectDB();
    const existing = await Product.findById(id);
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (
      auth.session.role === "seller" &&
      String(existing.sellerId) !== auth.session.sub
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    await existing.deleteOne();
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
