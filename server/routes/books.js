const router = require("express").Router();
const mongoose = require("mongoose");
const Book = require("../models/Book");
const Reservation = require("../models/Reservation");
const Review = require("../models/Review");
const requireAuth = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");
const { ROLES } = require("../constants");

const librarianOnly = [requireAuth, requireRole(ROLES.LIBRARIAN)];

function validId(id) {
  return mongoose.isValidObjectId(id);
}

// GET /api/books  (أي حد logged in)
router.get("/", requireAuth, async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.json(books);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/books/:id
router.get("/:id", requireAuth, async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: "Book not found" });
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json(book);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/books  (librarian فقط)
router.post("/", librarianOnly, async (req, res) => {
  try {
    const { title = "", author = "", category = "", isbn = "", description = "", coverImage = "", quantity } = req.body;

    if (title.trim().length < 2) return res.status(400).json({ message: "Title is required" });
    if (author.trim().length < 2) return res.status(400).json({ message: "Author is required" });
    if (!category.trim()) return res.status(400).json({ message: "Category is required" });

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 0)
      return res.status(400).json({ message: "Quantity must be a whole number, 0 or more" });

    const book = await Book.create({
      title: title.trim(),
      author: author.trim(),
      category: category.trim(),
      isbn: isbn.trim(),
      description: description.trim(),
      coverImage,
      copiesTotal: qty,
      copiesAvailable: qty,
    });

    res.status(201).json(book);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// PUT /api/books/:id  (librarian فقط)
router.put("/:id", librarianOnly, async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: "Book not found" });
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });

    const { title, author, category, isbn, description, coverImage, copiesTotal } = req.body;

    if (title !== undefined) {
      if (title.trim().length < 2) return res.status(400).json({ message: "Title is required" });
      book.title = title.trim();
    }
    if (author !== undefined) {
      if (author.trim().length < 2) return res.status(400).json({ message: "Author is required" });
      book.author = author.trim();
    }
    if (category !== undefined) {
      if (!category.trim()) return res.status(400).json({ message: "Category is required" });
      book.category = category.trim();
    }
    if (isbn !== undefined) book.isbn = isbn.trim();
    if (description !== undefined) book.description = description.trim();
    if (coverImage !== undefined) book.coverImage = coverImage;

    if (copiesTotal !== undefined) {
      const newTotal = Number(copiesTotal);
      if (!Number.isInteger(newTotal) || newTotal < 0)
        return res.status(400).json({ message: "Copies must be a whole number, 0 or more" });

      // النسخ المحجوزة حالياً = الإجمالي - المتاح
      const borrowed = book.copiesTotal - book.copiesAvailable;
      if (newTotal < borrowed)
        return res.status(400).json({ message: `${borrowed} copies are currently reserved, total can't be less than that` });

      book.copiesTotal = newTotal;
      book.copiesAvailable = newTotal - borrowed;
    }

    await book.save();
    res.json(book);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE /api/books/:id  (librarian فقط)
router.delete("/:id", librarianOnly, async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: "Book not found" });
    // ممنوع نمسح كتاب عليه حجوزات شغالة (وإلا النسخ المحجوزة تضيع)
    const active = await Reservation.countDocuments({ "items.book": req.params.id, status: "reserved" });
    if (active > 0)
      return res.status(409).json({ message: `Can't delete: ${active} active reservation(s) include this book` });

    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    await Review.deleteMany({ book: book._id }); // تقييمات الكتاب تتمسح معاه
    res.json({ message: "Book deleted" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;