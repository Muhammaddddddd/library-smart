const router = require("express").Router();
const mongoose = require("mongoose");
const Book = require("../models/Book");
const Review = require("../models/Review");
const requireAuth = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");
const { ROLES } = require("../constants");

const studentOnly = [requireAuth, requireRole(ROLES.STUDENT)];

// الشكل اللي الفرونت بيستخدمه
function present(r) {
  return {
    id: r._id,
    bookId: r.book,
    rating: r.rating,
    comment: r.comment,
    userName: r.user?.fullName || "Deleted account",
    userPhoto: r.user?.photoUrl || "",
    userId: r.user?._id || null,
    date: r.updatedAt,
  };
}

// GET /api/reviews/book/:bookId  (أي حد logged in)
router.get("/book/:bookId", requireAuth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.bookId)) return res.json([]);
    const list = await Review.find({ book: req.params.bookId })
      .sort({ updatedAt: -1 })
      .populate("user", "fullName photoUrl");
    res.json(list.map(present));
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// PUT /api/reviews/book/:bookId  (student) body: { rating, comment }
// لو قيّم قبل كده نحدّث تقييمه
router.put("/book/:bookId", studentOnly, async (req, res) => {
  try {
    const { bookId } = req.params;
    if (!mongoose.isValidObjectId(bookId) || !(await Book.exists({ _id: bookId })))
      return res.status(404).json({ message: "Book not found" });

    const rating = Number(req.body.rating);
    const comment = String(req.body.comment ?? "").trim();
    if (!Number.isInteger(rating) || rating < 1 || rating > 5)
      return res.status(400).json({ message: "Rating must be from 1 to 5" });
    if (comment.length < 3 || comment.length > 1000)
      return res.status(400).json({ message: "Comment must be 3 to 1000 characters" });

    const review = await Review.findOneAndUpdate(
      { book: bookId, user: req.userId },
      { rating, comment },
      { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
    ).populate("user", "fullName photoUrl");

    res.json(present(review));
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE /api/reviews/:id  (student يمسح تقييمه هو)
router.delete("/:id", studentOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(404).json({ message: "Review not found" });
    const r = await Review.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!r) return res.status(404).json({ message: "Review not found" });
    res.json({ message: "Review deleted" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
