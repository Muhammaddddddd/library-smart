const router = require("express").Router();
const mongoose = require("mongoose");
const Book = require("../models/Book");
const Reservation = require("../models/Reservation");
const requireAuth = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");
const { ROLES } = require("../constants");

const studentOnly = [requireAuth, requireRole(ROLES.STUDENT)];
const librarianOnly = [requireAuth, requireRole(ROLES.LIBRARIAN)];

// الحقول اللي بنعرضها للـ librarian عن الطالب والكتاب
const STUDENT_FIELDS = "fullName studentId email phone faculty libraryCard photoUrl";
const BOOK_FIELDS = "title author category isbn coverImage copiesTotal copiesAvailable";

function populateFull(query) {
  return query.populate("user", STUDENT_FIELDS).populate("items.book", BOOK_FIELDS);
}

// بيرجّع النسخ للمتاح. items = [{ book, qty }]
async function restoreCopies(items) {
  await Promise.all(
    items
      .filter((i) => i.book)
      .map((i) => Book.updateOne({ _id: i.book }, { $inc: { copiesAvailable: i.qty } }))
  );
}

// POST /api/reservations  (student) — الطالب يضغط Confirm = الحجز اتم على طول
// body: { items: [{ bookId, qty }] }
router.post("/", studentOnly, async (req, res) => {
  const taken = []; // اللي اتنقص فعلاً (علشان نرجّعه لو حصل خطأ)
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0)
      return res.status(400).json({ message: "Your cart is empty" });

    // ندمج التكرار ونتأكد من القيم
    const merged = new Map();
    for (const it of items) {
      const qty = Number(it?.qty ?? 1);
      if (!mongoose.isValidObjectId(it?.bookId) || !Number.isInteger(qty) || qty < 1)
        return res.status(400).json({ message: "Invalid book in cart" });
      merged.set(String(it.bookId), (merged.get(String(it.bookId)) || 0) + qty);
    }

    const lines = [];
    for (const [id, qty] of merged) {
      // ينقص qty بشرط إن المتاح >= qty، في خطوة واحدة (من غير حجز زيادة)
      const book = await Book.findOneAndUpdate(
        { _id: id, copiesAvailable: { $gte: qty } },
        { $inc: { copiesAvailable: -qty } },
        { new: true }
      );

      if (!book) {
        await restoreCopies(taken);
        const exists = await Book.findById(id);
        const msg = exists
          ? `Only ${exists.copiesAvailable} copies of "${exists.title}" are available`
          : "One of the books no longer exists";
        return res.status(409).json({ message: msg });
      }

      taken.push({ book: book._id, qty });
      lines.push({ book: book._id, title: book.title, author: book.author, qty });
    }

    const reservation = await Reservation.create({ user: req.userId, items: lines });
    res.status(201).json(await populateFull(Reservation.findById(reservation._id)));
  } catch (e) {
    await restoreCopies(taken).catch(() => {});
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/reservations/mine  (student: حجوزاتي)
router.get("/mine", studentOnly, async (req, res) => {
  try {
    const list = await Reservation.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .populate("items.book", "title author category coverImage");
    res.json(list);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/reservations  (librarian: كل الحجوزات ببيانات الطالب والكتاب)
// ?status=reserved|returned|cancelled
router.get("/", librarianOnly, async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) {
      if (!Reservation.STATUSES.includes(req.query.status))
        return res.status(400).json({ message: "Invalid status" });
      filter.status = req.query.status;
    }
    res.json(await populateFull(Reservation.find(filter).sort({ createdAt: -1 })));
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// تغيير الحالة بشرط إنها لسه reserved (علشان النسخ ما ترجعش مرتين)
async function closeReservation(filter, status, res) {
  const updated = await Reservation.findOneAndUpdate(
    { ...filter, status: "reserved" },
    { status },
    { new: true }
  );

  if (!updated) {
    const exists = await Reservation.findOne(filter);
    if (!exists) return res.status(404).json({ message: "Reservation not found" });
    return res.status(409).json({ message: `Already ${exists.status}` });
  }

  await restoreCopies(updated.items);
  res.json(await populateFull(Reservation.findById(updated._id)));
}

// PATCH /api/reservations/:id  (librarian) body: { status: "returned" | "cancelled" }
router.patch("/:id", librarianOnly, async (req, res) => {
  try {
    const { status } = req.body;
    if (!["returned", "cancelled"].includes(status))
      return res.status(400).json({ message: "Status must be returned or cancelled" });
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(404).json({ message: "Reservation not found" });
    await closeReservation({ _id: req.params.id }, status, res);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// PATCH /api/reservations/:id/cancel  (student يلغي حجزه هو)
router.patch("/:id/cancel", studentOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(404).json({ message: "Reservation not found" });
    await closeReservation({ _id: req.params.id, user: req.userId }, "cancelled", res);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
