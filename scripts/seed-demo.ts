/**
 * Seed demo categories + products into MongoDB.
 * Each product belongs to its own category (T-Shirt, Shirt, Heels, …).
 * Run: npx tsx scripts/seed-demo.ts
 */
import fs from "fs";
import path from "path";
import mongoose from "mongoose";

function loadEnv() {
  const envPath = path.join(process.cwd(), ".env.local");
  const raw = fs.readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const i = line.indexOf("=");
    const key = line.slice(0, i).trim();
    const val = line.slice(i + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv();

const CategorySchema = new mongoose.Schema(
  {
    name: String,
    slug: { type: String, unique: true },
    description: String,
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const ProductSchema = new mongoose.Schema(
  {
    sellerId: { type: mongoose.Schema.Types.ObjectId, default: null },
    title: String,
    slug: { type: String, unique: true },
    description: String,
    images: [String],
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    variants: [],
    price: Number,
    compareAtPrice: Number,
    stock: Number,
    sku: String,
    tags: [String],
    status: { type: String, default: "live" },
    ratingsAvg: { type: Number, default: 0 },
    ratingsCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Category =
  mongoose.models.Category || mongoose.model("Category", CategorySchema);
const Product =
  mongoose.models.Product || mongoose.model("Product", ProductSchema);

type DemoProduct = {
  title: string;
  slug: string;
  categorySlug: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  sku: string;
  tags: string[];
  description: string;
  images: string[];
};

const categories = [
  { name: "T-Shirt", slug: "t-shirt", sortOrder: 1 },
  { name: "Shirt", slug: "shirt", sortOrder: 2 },
  { name: "Blazer", slug: "blazer", sortOrder: 3 },
  { name: "Trousers", slug: "trousers", sortOrder: 4 },
  { name: "Dress", slug: "dress", sortOrder: 5 },
  { name: "Loafers", slug: "loafers", sortOrder: 6 },
  { name: "Heels", slug: "heels", sortOrder: 7 },
  { name: "Sneakers", slug: "sneakers", sortOrder: 8 },
  { name: "Boots", slug: "boots", sortOrder: 9 },
  { name: "Sandals", slug: "sandals", sortOrder: 10 },
];

const products: DemoProduct[] = [
  {
    title: "Aurum Cotton Tee",
    slug: "aurum-cotton-tee",
    categorySlug: "t-shirt",
    price: 1499,
    stock: 50,
    sku: "TSH-001",
    tags: ["tee", "cotton", "casual"],
    description:
      "Premium cotton T-shirt with gold foil Zoya mark. Demo — replace later.",
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    title: "Noir Essential Tee",
    slug: "noir-essential-tee",
    categorySlug: "t-shirt",
    price: 1299,
    compareAtPrice: 1599,
    stock: 40,
    sku: "TSH-002",
    tags: ["tee", "black", "basic"],
    description: "Soft black everyday T-shirt. Demo — replace later.",
    images: [
      "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    title: "Noir Silk Shirt",
    slug: "noir-silk-shirt",
    categorySlug: "shirt",
    price: 4999,
    compareAtPrice: 6499,
    stock: 24,
    sku: "SHT-001",
    tags: ["shirt", "silk", "men"],
    description:
      "Fluid black silk shirt with soft gold-thread collar. Demo — replace later.",
    images: [
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    title: "Ivory Poplin Shirt",
    slug: "ivory-poplin-shirt",
    categorySlug: "shirt",
    price: 3799,
    stock: 20,
    sku: "SHT-002",
    tags: ["shirt", "poplin", "formal"],
    description: "Crisp ivory poplin shirt for evening wear. Demo — replace later.",
    images: [
      "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    title: "Golden Hour Blazer",
    slug: "golden-hour-blazer",
    categorySlug: "blazer",
    price: 8999,
    compareAtPrice: 10999,
    stock: 12,
    sku: "BLZ-001",
    tags: ["blazer", "women", "evening"],
    description:
      "Structured charcoal blazer with subtle gold lining. Demo — replace later.",
    images: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    title: "Maison Linen Trousers",
    slug: "maison-linen-trousers",
    categorySlug: "trousers",
    price: 3599,
    stock: 30,
    sku: "TRS-001",
    tags: ["trousers", "linen"],
    description: "Relaxed linen trousers for warm evenings. Demo — replace later.",
    images: [
      "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    title: "Obsidian Knit Dress",
    slug: "obsidian-knit-dress",
    categorySlug: "dress",
    price: 6799,
    compareAtPrice: 7999,
    stock: 18,
    sku: "DRS-001",
    tags: ["dress", "knit", "women"],
    description: "Body-skimming knit dress in pure black. Demo — replace later.",
    images: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    title: "Velvet Night Loafers",
    slug: "velvet-night-loafers",
    categorySlug: "loafers",
    price: 7499,
    compareAtPrice: 8999,
    stock: 16,
    sku: "LOF-001",
    tags: ["loafers", "velvet", "men"],
    description: "Black velvet loafers with gold hardware. Demo — replace later.",
    images: [
      "https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    title: "Gilded Strap Heels",
    slug: "gilded-strap-heels",
    categorySlug: "heels",
    price: 8299,
    stock: 14,
    sku: "HEL-001",
    tags: ["heels", "women", "party"],
    description: "Sculpted heels with a thin gold strap. Demo — replace later.",
    images: [
      "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    title: "Midnight Leather Sneakers",
    slug: "midnight-leather-sneakers",
    categorySlug: "sneakers",
    price: 5999,
    compareAtPrice: 6999,
    stock: 28,
    sku: "SNK-001",
    tags: ["sneakers", "leather"],
    description:
      "Minimal black leather sneakers with cream sole. Demo — replace later.",
    images: [
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    title: "Studio Chelsea Boots",
    slug: "studio-chelsea-boots",
    categorySlug: "boots",
    price: 9999,
    stock: 10,
    sku: "BOT-001",
    tags: ["boots", "chelsea"],
    description:
      "Classic Chelsea boots in matte black leather. Demo — replace later.",
    images: [
      "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    title: "Soft Gold Sandals",
    slug: "soft-gold-sandals",
    categorySlug: "sandals",
    price: 4299,
    stock: 22,
    sku: "SND-001",
    tags: ["sandals", "women", "summer"],
    description:
      "Lightweight sandals with soft-gold metallic finish. Demo — replace later.",
    images: [
      "https://images.unsplash.com/photo-1603487742131-4160ec999306?auto=format&fit=crop&w=900&q=80",
    ],
  },
];

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing MONGODB_URI");

  await mongoose.connect(uri);
  console.log("Connected to", mongoose.connection.name);

  // Remove old broad demo categories if present
  await Category.deleteMany({ slug: { $in: ["clothes", "shoes"] } });

  const categoryIds: Record<string, mongoose.Types.ObjectId> = {};

  for (const cat of categories) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      {
        name: cat.name,
        slug: cat.slug,
        description: `${cat.name} category — demo data, replace later.`,
        isActive: true,
        sortOrder: cat.sortOrder,
      },
      { upsert: true, returnDocument: "after" }
    );
    categoryIds[cat.slug] = doc!._id as mongoose.Types.ObjectId;
    console.log("Category:", cat.name);
  }

  const clothingSizes = ["XS", "S", "M", "L", "XL", "XXL"];
  const shoeSizes = ["6", "7", "8", "9", "10", "11"];
  const shoeSlugs = new Set(["loafers", "heels", "sneakers", "boots", "sandals"]);

  for (const item of products) {
    const categoryId = categoryIds[item.categorySlug];
    if (!categoryId) throw new Error(`Missing category ${item.categorySlug}`);

    const labels = shoeSlugs.has(item.categorySlug) ? shoeSizes : clothingSizes;
    const sizes = labels.map((label, i) => ({
      label,
      stock: 5 + ((i * 3) % 8),
    }));
    const stock = sizes.reduce((sum, s) => sum + s.stock, 0);

    await Product.findOneAndUpdate(
      { slug: item.slug },
      {
        title: item.title,
        slug: item.slug,
        description: item.description,
        images: item.images,
        categoryId,
        price: item.price,
        compareAtPrice: item.compareAtPrice,
        stock,
        sizes,
        sku: item.sku,
        tags: item.tags,
        sellerId: null,
        status: "live",
        isActive: true,
        variants: [],
        ratingsAvg: 0,
        ratingsCount: 0,
      },
      { upsert: true, returnDocument: "after" }
    );
    console.log(`Product: ${item.title} → ${item.categorySlug}`);
  }

  // Hide leftover products that were under old Clothes/Shoes only if orphaned? keep them live with new cats.
  // Optionally deactivate old demo slugs that we renamed out of clothes/shoes list — none needed.

  const counts = await Promise.all(
    categories.map(async (c) => ({
      name: c.name,
      count: await Product.countDocuments({
        categoryId: categoryIds[c.slug],
        status: "live",
      }),
    }))
  );

  console.log("\nStored in MongoDB (zoya):");
  for (const row of counts) {
    console.log(`  ${row.name}: ${row.count} product(s)`);
  }

  await mongoose.disconnect();
  console.log("\nDone. Frontend reads these from DB via /shop and home.");
}

main().catch(async (err) => {
  console.error(err);
  try {
    await mongoose.disconnect();
  } catch {
    /* ignore */
  }
  process.exit(1);
});
