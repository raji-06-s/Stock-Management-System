
import mongoose from "mongoose";
import dotenv from "dotenv";
import { Product } from "./models.js";

dotenv.config();

const categories = [
  "Double-Sided Tape",
  "Masking Tape",
  "Foam Tape",
  "PVC Tape",
  "Cloth Tape",
  "Transfer Tape",
  "Automotive Trim Tape",
  "Protective Film"
];

const widths = [6, 9, 12, 18, 24, 36, 48, 50];
const thicknesses = [0.08, 0.12, 0.15, 0.2, 0.25];
const brands = ["Motobond Select", "MB Industrial", "BondLine"];

try {
  await mongoose.connect(
    process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/motobond_inventory"
  );

  let count = await Product.countDocuments();

  console.log(`Existing products: ${count}`);

  for (let i = 1; count < 200; i++) {
    const sku = `MB-${String(i).padStart(4, "0")}`;

    // Skip SKUs that already exist
    if (await Product.exists({ sku })) {
      continue;
    }

    const index = i - 1;
    const category = categories[index % categories.length];
    const width = widths[index % widths.length];

    await Product.create({
      name: `${category} ${width}mm Series ${String(i).padStart(3, "0")}`,
      sku,
      category,
      tapeType: category,
      widthMm: width,
      thicknessMm: thicknesses[index % thicknesses.length],
      brand: brands[index % brands.length],
      standardRollLength: [25, 50, 100][index % 3],
      purchasePrice: 80 + (index % 30) * 7,
      sellingPrice: 110 + (index % 30) * 9,
      minimumStockMetres: 100 + (index % 8) * 25,
      active: true
    });

    count++;
  }

  console.log(`Success! Total products: ${count}`);
} catch (error) {
  console.error("Product seeding failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
