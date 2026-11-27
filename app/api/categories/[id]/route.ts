import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/require-auth";
import { slugify } from "@/lib/slug";
import { Category } from "@/models/Category";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: Request, ctx: Ctx) {
  const { error } = await requireSession(["admin"]);
  if (error) return error;
  const { id } = await ctx.params;

  try {
    const body = await request.json();
    await connectDB();
    const update: Record<string, unknown> = {};
    if (body.name) update.name = String(body.name).trim();
    if (body.slug || body.name) update.slug = slugify(body.slug || body.name);
    if (body.description !== undefined) update.description = body.description;
    if (body.image !== undefined) update.image = body.image;
    if (body.sortOrder !== undefined) update.sortOrder = Number(body.sortOrder);
    if (body.isActive !== undefined) update.isActive = !!body.isActive;
    if (body.parentId !== undefined) update.parentId = body.parentId || null;

    const category = await Category.findByIdAndUpdate(id, update, { new: true });
    if (!category) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ category });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, ctx: Ctx) {
  const { error } = await requireSession(["admin"]);
  if (error) return error;
  const { id } = await ctx.params;

  try {
    await connectDB();
    await Category.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
