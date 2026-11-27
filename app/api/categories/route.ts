import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/require-auth";
import { slugify } from "@/lib/slug";
import { Category } from "@/models/Category";

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const all = searchParams.get("all") === "1";
    const filter = all ? {} : { isActive: true };
    const categories = await Category.find(filter).sort({ sortOrder: 1, name: 1 }).lean();
    return NextResponse.json({ categories });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to load categories" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { error } = await requireSession(["admin"]);
  if (error) return error;

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });

    await connectDB();
    let slug = slugify(body.slug || name);
    const exists = await Category.findOne({ slug }).lean();
    if (exists) slug = `${slug}-${Date.now().toString().slice(-4)}`;

    const category = await Category.create({
      name,
      slug,
      description: body.description || "",
      image: body.image || "",
      parentId: body.parentId || null,
      sortOrder: Number(body.sortOrder || 0),
      isActive: body.isActive !== false,
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
