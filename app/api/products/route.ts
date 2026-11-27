import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/require-auth";
import { slugify } from "@/lib/slug";
import { Product, totalStockFromSizes } from "@/models/Product";
import { SellerProfile } from "@/models/SellerProfile";
import { normalizeSizes } from "@/lib/sizes";

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim();
    const category = searchParams.get("category");
    const status = searchParams.get("status");
    const sellerId = searchParams.get("sellerId");
    const admin = searchParams.get("admin") === "1";
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const size = searchParams.get("size")?.trim().toUpperCase();
    const sort = searchParams.get("sort") || "newest";

    const filter: Record<string, unknown> = {};
    if (!admin) {
      filter.status = "live";
      filter.isActive = true;
    } else if (status) {
      filter.status = status;
    }
    if (category) filter.categoryId = category;
    if (sellerId) filter.sellerId = sellerId;
    if (q) filter.title = { $regex: q, $options: "i" };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) (filter.price as Record<string, number>).$gte = Number(minPrice);
      if (maxPrice) (filter.price as Record<string, number>).$lte = Number(maxPrice);
    }
    if (size) {
      filter.sizes = { $elemMatch: { label: size, stock: { $gt: 0 } } };
    }

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      newest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      name: { title: 1 },
    };

    const products = await Product.find(filter)
      .sort(sortMap[sort] || sortMap.newest)
      .populate("categoryId", "name slug")
      .lean();

    return NextResponse.json({ products });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireSession(["admin", "seller"]);
  if (auth.error || !auth.session) return auth.error!;

  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim();
    const price = Number(body.price);
    if (!title || !description || Number.isNaN(price)) {
      return NextResponse.json({ error: "Title, description, price required" }, { status: 400 });
    }

    await connectDB();

    let sellerId = body.sellerId || null;
    let status = body.status || "draft";

    if (auth.session.role === "seller") {
      const profile = await SellerProfile.findOne({ userId: auth.session.sub }).lean();
      if (!profile || profile.approvalStatus !== "approved") {
        return NextResponse.json(
          { error: "Seller must be approved before adding products" },
          { status: 403 }
        );
      }
      sellerId = auth.session.sub;
      status = body.status === "draft" ? "draft" : "pending";
    } else {
      status = body.status || "live";
    }

    let slug = slugify(body.slug || title);
    if (await Product.findOne({ slug }).lean()) {
      slug = `${slug}-${Date.now().toString().slice(-5)}`;
    }

    const sizes = normalizeSizes(body.sizes);
    const stock = sizes.length ? totalStockFromSizes(sizes) : Number(body.stock ?? 0);

    const product = await Product.create({
      title,
      slug,
      description,
      price,
      compareAtPrice: body.compareAtPrice ? Number(body.compareAtPrice) : undefined,
      stock,
      sku: body.sku || "",
      images: Array.isArray(body.images) ? body.images : [],
      categoryId: body.categoryId || null,
      tags: Array.isArray(body.tags) ? body.tags : [],
      sizes,
      variants: Array.isArray(body.variants) ? body.variants : [],
      sellerId,
      status,
      isActive: body.isActive !== false,
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
