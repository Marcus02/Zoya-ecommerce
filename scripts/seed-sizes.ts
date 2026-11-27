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

const clothing = ["XS", "S", "M", "L", "XL", "XXL"];
const shoes = ["6", "7", "8", "9", "10", "11"];
const clothingCats = ["t-shirt", "shirt", "blazer", "trousers", "dress"];
const shoeCats = ["loafers", "heels", "sneakers", "boots", "sandals"];

function stockFor(labels: string[]) {
  return labels.map((label, i) => ({ label, stock: 5 + ((i * 3) % 8) }));
}

async function main() {
  await mongoose.connect(process.env.MONGODB_URI!);
  const Category = mongoose.connection.collection("categories");
  const Product = mongoose.connection.collection("products");
  const cats = await Category.find({}).toArray();
  const products = await Product.find({}).toArray();

  let n = 0;
  for (const p of products) {
    const cat = cats.find((c) => String(c._id) === String(p.categoryId));
    const slug = String(cat?.slug || "");
    const labels = clothingCats.includes(slug)
      ? clothing
      : shoeCats.includes(slug)
        ? shoes
        : clothing;
    const sizes = stockFor(labels);
    const stock = sizes.reduce((s, x) => s + x.stock, 0);
    await Product.updateOne({ _id: p._id }, { $set: { sizes, stock } });
    n += 1;
  }

  console.log(`Updated sizes on ${n} products`);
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
