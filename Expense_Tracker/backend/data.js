/**
 * FinVault — Bulk Transaction Import Script
 * ==========================================
 * Run from inside the backend/ folder:
 *   node seed/importTransactions.js --email=you@email.com
 *
 * Prerequisites:
 *   1. .env populated (MONGO_URI etc.)
 *   2. Account registered + email verified
 */

import "dotenv/config";
import mongoose from "mongoose";
import { User }        from "../backend/src/models/User.model.js";
import { Category }    from "../backend/src/models/Category.model.js";
import { Transaction } from "../backend/src/models/Transaction.model.js";
const TARGET_EMAIL = "poojabatva2005@gmail.com";

// ═══════════════════════════════════════════════════════════════════════════════
// CATEGORY DEFINITIONS
// Exactly the labels used in RAW data — nothing more.
// ═══════════════════════════════════════════════════════════════════════════════
// const CATEGORY_DEFS = [
//   // ── Expense ────────────────────────────────────────────────────────────────
//   { name: "Travel",      type: "expense", icon: "🚗", color: "#607d8b" },
//   { name: "Food",        type: "expense", icon: "🍱", color: "#ff9800" },
//   { name: "Snacks",      type: "expense", icon: "🍿", color: "#f57c00" },
//   { name: "Art Supply",  type: "expense", icon: "🎨", color: "#9c27b0" },
//   { name: "Recharge",    type: "expense", icon: "📱", color: "#00bcd4" },
//   { name: "Shopping",    type: "expense", icon: "🛍️",  color: "#e91e63" },
//   { name: "SIP",         type: "expense", icon: "📈", color: "#1565c0" },
//   // ── Income ─────────────────────────────────────────────────────────────────
//   { name: "Cashback",    type: "income",  icon: "🔄", color: "#00c853" },
// ];

// ─── Note labels per category ─────────────────────────────────────────────────
// const NOTES = {
//   "Travel":     "Auto / Cab ride",
//   "Food":       "Food & dining",
//   "Snacks":     "Snacks",
//   "Art Supply": "Art supply purchase",
//   "Recharge":   "Mobile / DTH recharge",
//   "Shopping":   "Shopping",
//   "SIP":        "SIP investment",
//   "Cashback":   "Cashback / refund",
// };

// ═══════════════════════════════════════════════════════════════════════════════
// RAW DATA — exactly as provided, no additions or removals
// Format: ["DD/MM/YYYY", "HH:MM:SS", amount, "DR"|"CR", "Category"]
// Notes:
//   • 13/03/2026 ₹42 FAILURE row excluded
//   • Duplicate PDF pages deduplicated
//   • "cashback" (lowercase) on 05/03 normalised → "Cashback"
// ═══════════════════════════════════════════════════════════════════════════════
const RAW = [
  // ── March 2026 ─────────────────────────────────────────────────────────────
  ["07/02/2026", "17:42:32",   1613, "CR", "Salary"],
  ["07/03/2026", "17:07:37",  10000, "CR", "Salary"],
];

// ─── Parse "DD/MM/YYYY" + "HH:MM:SS" → IST Date ───────────────────────────────
const parseDate = (d, t) => {
  const [day, mon, year] = d.split("/");
  return new Date(`${year}-${mon}-${day}T${t}+05:30`);
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════════════════════

async function main() {
  console.log("\n🔌 Connecting to MongoDB…");
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ Connected.\n");

  // 1. Find user
  const user = await User.findOne({ email: TARGET_EMAIL.toLowerCase() });
  if (!user) {
    console.error(`❌ No user found with email: ${TARGET_EMAIL}`);
    process.exit(1);
  }
  console.log(`👤 User: ${user.name} (${user.email})`);

//   // 2. Upsert categories
//   console.log("\n📂 Setting up categories…");
//   const catMap = {}; // name → ObjectId

//   for (const def of CATEGORY_DEFS) {
//     let cat = await Category.findOne({ user: user._id, name: def.name, type: def.type });
//     if (!cat) {
//       cat = await Category.create({ ...def, user: user._id });
//       console.log(`   + created — ${def.icon}  ${def.name} (${def.type})`);
//     } else {
//       console.log(`   ✓ exists  — ${def.icon}  ${def.name} (${def.type})`);
//     }
//     catMap[def.name] = cat._id;
//   }

  // 3. Build documents
  console.log("\n📊 Preparing transactions…");
  const docs    = [];
  const skipped = [];

  for (const [dateStr, timeStr, amount, dr_cr, rawCat] of RAW) {
    const txType = dr_cr === "CR" ? "income" : "expense";

    // Normalise first char to uppercase (handles "cashback" typo in source)
    const catName = rawCat.charAt(0).toUpperCase() + rawCat.slice(1);
    const categoryId = (await Category.findOne({ user: user._id, name: catName, type: txType }))?._id;

    if (!categoryId) {
      skipped.push(`${dateStr} ₹${amount} ${dr_cr} — unknown category "${rawCat}"`);
      continue;
    }

    docs.push({
      user:     user._id,
      category: categoryId,
      type:     txType,
      amount,
      date:     parseDate(dateStr, timeStr),
    });
  }

  if (skipped.length) {
    console.log(`\n⚠️  Skipped ${skipped.length} row(s):`);
    skipped.forEach((s) => console.log(`   • ${s}`));
  }
  console.log(`   → ${docs.length} transactions ready`);

  // 4. Duplicate guard
//   const existing = await Transaction.countDocuments({ user: user._id});
//   if (existing > 0) {
//     console.log(`\n⚠️  ${existing} previously imported transactions already exist.`);
//     console.log("   Delete them first, then re-run:\n");
//     console.log(`   db.transactions.deleteMany({ user: ObjectId("${user._id}"), tags: "imported" })\n`);
//     await mongoose.disconnect();
//     process.exit(0);
//   }

  // 5. Bulk insert
  console.log("\n💾 Inserting…");
  const result = await Transaction.insertMany(docs, { ordered: false });
  console.log(`✅ Inserted ${result.length} transactions.\n`);

  // 6. Summary totals
  const expDocs = docs.filter((d) => d.type === "expense");
  const incDocs = docs.filter((d) => d.type === "income");
  const totalExp = expDocs.reduce((s, d) => s + d.amount, 0);
  const totalInc = incDocs.reduce((s, d) => s + d.amount, 0);

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("📋  Import Summary");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`   Total inserted  : ${result.length}`);
  console.log(`   Expenses (DR)   : ${expDocs.length}  →  ₹${totalExp.toFixed(2)}`);
  console.log(`   Income   (CR)   : ${incDocs.length}   →  ₹${totalInc.toFixed(2)}`);
  console.log(`   Net             : ₹${(totalInc - totalExp).toFixed(2)}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  // 7. Per-category breakdown
//   const byCat = {};
//   for (const d of docs) {
//     const name = Object.entries(catMap).find(([, id]) => id.equals(d.category))?.[0] ?? "?";
//     byCat[name] = (byCat[name] ?? 0) + d.amount;
//   }

//   console.log("📂  By Category (highest → lowest):");
//   Object.entries(byCat)
//     .sort(([, a], [, b]) => b - a)
//     .forEach(([name, total]) => {
//       const def = CATEGORY_DEFS.find((c) => c.name === name);
//       console.log(`   ${(def?.icon ?? " ").padEnd(2)}  ${name.padEnd(14)}  ₹${total.toFixed(2)}`);
//     });

  console.log("\n🎉 Done! Open FinVault to see your data.\n");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("❌ Import failed:", err.message);
  process.exit(1);
});