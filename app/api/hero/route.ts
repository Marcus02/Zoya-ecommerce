import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/require-auth";
import { HeroSlide } from "@/models/HeroSlide";

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const all = searchParams.get("all") === "1";
    const filter = all ? {} : { isActive: true };
    const slides = await HeroSlide.find(filter).sort({ sortOrder: 1, createdAt: -1 }).lean();
    return NextResponse.json({ slides });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to load hero slides" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { error } = await requireSession(["admin"]);
  if (error) return error;

  try {
    const body = await request.json();
    const image = String(body.image || "").trim();
    if (!image) {
      return NextResponse.json({ error: "Image is required" }, { status: 400 });
    }

    await connectDB();
    const slide = await HeroSlide.create({
      image,
      title: body.title || "",
      subtitle: body.subtitle || "",
      sortOrder: Number(body.sortOrder || 0),
      isActive: body.isActive !== false,
    });

    return NextResponse.json({ slide }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create slide" }, { status: 500 });
  }
}
