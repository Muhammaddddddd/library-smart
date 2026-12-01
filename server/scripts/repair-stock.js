// تشغيل: cd server && node scripts/repair-stock.js          (يعرض بس)
//        cd server && node scripts/repair-stock.js --fix    (يصلّح)
// بيحسب copiesAvailable الصح = copiesTotal - مجموع النسخ في الحجوزات reserved
// وبيحوّل الحجوزات القديمة (pending/approved/rejected) للنظام الجديد.
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const Book = require("../models/Book");

const FIX = process.argv.includes("--fix");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const reservations = mongoose.connection.collection("reservations");

  const old = await reservations.countDocuments({ status: { $in: ["pending", "approved", "rejected"] } });
  console.log(`Old-status reservations: ${old}`);
  if (FIX) {
    await reservations.updateMany({ status: { $in: ["pending", "approved"] } }, { $set: { status: "reserved" } });
    await reservations.updateMany({ status: "rejected" }, { $set: { status: "cancelled" } });
    await reservations.updateMany(
      { "items.qty": { $exists: false } },
      { $set: { "items.$[].qty": 1 } }
    );
  }

  // المحجوز فعلياً لكل كتاب
  const reserved = {};
  for await (const r of reservations.find({ status: { $in: ["reserved", "pending", "approved"] } })) {
    for (const it of r.items || []) {
      if (!it.book) continue;
      reserved[it.book] = (reserved[it.book] || 0) + (it.qty || 1);
    }
  }

  let bad = 0;
  for (const b of await Book.find()) {
    const out = reserved[String(b._id)] || 0;
    const expected = b.copiesTotal - out;
    if (expected < 0 || b.copiesAvailable !== expected) {
      bad++;
      console.log(`✗ "${b.title}": total=${b.copiesTotal} available=${b.copiesAvailable} reserved=${out} -> available should be ${Math.max(expected, 0)}`);
      if (FIX) {
        b.copiesTotal = Math.max(b.copiesTotal, out);
        b.copiesAvailable = b.copiesTotal - out;
        await b.save();
      }
    }
  }
  console.log(bad ? `${bad} book(s) ${FIX ? "fixed" : "need fixing (run with --fix)"}` : "Stock is consistent ✓");
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
