import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/require-auth";
import { HeroSlide } from "@/models/HeroSlide";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: Request, ctx: Ctx) {
  const { error } = await requireSession(["admin"]);
  if (error) return error;
  const { id } = await ctx.params;

  try {
    const body = await request.json();
    await connectDB();
    const update: Record<string, unknown> = {};
    if (body.image !== undefined) update.image = String(body.image).trim();
    if (body.title !== undefined) update.title = body.title;
    if (body.subtitle !== undefined) update.subtitle = body.subtitle;
    if (body.sortOrder !== undefined) update.sortOrder = Number(body.sortOrder);
    if (body.isActive !== undefined) update.isActive = !!body.isActive;

    const slide = await HeroSlide.findByIdAndUpdate(id, update, {
      returnDocument: "after",
    });
    if (!slide) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ slide });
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
    await HeroSlide.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
