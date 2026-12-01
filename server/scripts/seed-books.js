// تشغيل: cd server && node scripts/seed-books.js
// بيضيف كتب تجريبية بأغلفتها (من public/images) — ومش بيكرر كتاب موجود بنفس العنوان.
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const Book = require("../models/Book");

const BOOKS = [
  { title: "The Alchemist", author: "Paulo Coelho", category: "Fiction", cover: "the-alchemist.jpg", copies: 4,
    description: "A shepherd boy travels in search of a treasure and learns to follow his dreams." },
  { title: "Introduction to Algorithms", author: "Thomas H. Cormen", category: "Computer Science", cover: "intro-algorithms.jpg", copies: 3,
    description: "A comprehensive textbook on algorithms and data structures." },
  { title: "Clean Code", author: "Robert C. Martin", category: "Computer Science", cover: "clean-code.jpg", copies: 2,
    description: "A handbook of good practices for writing readable code." },
  { title: "Sapiens", author: "Yuval Noah Harari", category: "History", cover: "sapiens.jpg", copies: 3,
    description: "A brief history of humankind, from the Stone Age to today." },
  { title: "A Brief History of Time", author: "Stephen Hawking", category: "Science", cover: "brief-history-of-time.jpg", copies: 2,
    description: "From the Big Bang to black holes, explained for the general reader." },
  { title: "The Lean Startup", author: "Eric Ries", category: "Business", cover: "lean-startup.jpg", copies: 3,
    description: "How to build a business through fast experiments and learning." },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  for (const b of BOOKS) {
    const exists = await Book.findOne({ title: new RegExp(`^${b.title}$`, "i") });
    if (exists) {
      console.log(`skip   ${b.title} (already exists)`);
      continue;
    }
    await Book.create({
      title: b.title,
      author: b.author,
      category: b.category,
      description: b.description,
      coverImage: `/images/${b.cover}`,
      copiesTotal: b.copies,
      copiesAvailable: b.copies,
    });
    console.log(`added  ${b.title}`);
  }
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
