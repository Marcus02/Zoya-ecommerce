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

const slides = [
  {
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=80",
    title: "Zoya",
    subtitle: "Curated modern luxury — pieces that feel rare.",
    sortOrder: 1,
  },
  {
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1800&q=80",
    title: "New Season",
    subtitle: "Black, gold, and effortless elegance.",
    sortOrder: 2,
  },
  {
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1800&q=80",
    title: "Maison Edit",
    subtitle: "Discover apparel and footwear crafted for presence.",
    sortOrder: 3,
  },
  {
    image:
      "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1800&q=80",
    title: "Shop Zoya",
    subtitle: "Replace these demo slides anytime from Master Admin.",
    sortOrder: 4,
  },
];

async function main() {
  await mongoose.connect(process.env.MONGODB_URI!);
  const col = mongoose.connection.collection("heroslides");
  await col.deleteMany({});
  await col.insertMany(
    slides.map((s) => ({
      ...s,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }))
  );
  console.log(`Seeded ${slides.length} hero slides`);
  await mongoose.disconnect();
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
