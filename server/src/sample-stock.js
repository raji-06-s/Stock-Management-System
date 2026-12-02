
import mongoose from "mongoose";
import dotenv from "dotenv";
import {
  Product,
  Vendor,
  Roll,
  Purchase,
  Transaction,
  nextRollId
} from "./models.js";

import { round3 } from "./logic.js";

dotenv.config();

try {
  await mongoose.connect(
    process.env.MONGODB_URI ||
      "mongodb://127.0.0.1:27017/motobond_inventory"
  );

  const vendor = await Vendor.findOne({ active: true });

  if (!vendor) {
    throw new Error("No active vendor found. Add a vendor first.");
  }

  const products = await Product.find({ active: true });
  let updated = 0;

  for (const product of products) {
    const stats = await Roll.aggregate([
      {
        $match: {
          product: product._id,
          status: "available"
        }
      },
      {
        $group: {
          _id: null,
          metres: { $sum: "$remainingLength" }
        }
      }
    ]);

    const current = round3(stats[0]?.metres || 0);
    const minimum = product.minimumStockMetres || 0;

    if (current >= minimum) continue;

    const length = product.standardRollLength || 50;

    if (length <= 0) continue;

    const count = Math.ceil((minimum - current) / length);

    const purchase = await Purchase.create({
      purchaseRef: `PO-SAMPLE-${Date.now()}-${updated}`,
      vendor: vendor._id,
      product: product._id,
      rollCount: count,
      lengthPerRoll: length,
      unitPrice: product.purchasePrice || 0,
      totalAmount: round3(count * (product.purchasePrice || 0))
    });

    for (let i = 0; i < count; i++) {
      const roll = await Roll.create({
        rollId: await nextRollId(),
        product: product._id,
        vendor: vendor._id,
        purchase: purchase._id,
        originalLength: length,
        remainingLength: length,
        status: "available",
        notes: "Sample stock for internship demo"
      });

      await Transaction.create({
        type: "receipt",
        product: product._id,
        roll: roll._id,
        rollId: roll.rollId,
        vendor: vendor._id,
        purchase: purchase._id,
        lengthMetres: length,
        beforeLength: 0,
        afterLength: length,
        note: "Sample stock for internship demo"
      });
    }

    updated++;
    console.log(`Updated ${product.sku}: ${current} m -> sample stock added`);
  }

  console.log(`Finished. Products updated: ${updated}`);
} catch (error) {
  console.error("Sample stock failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
