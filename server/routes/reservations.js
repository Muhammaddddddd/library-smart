const router = require("express").Router();
const mongoose = require("mongoose");
const Book = require("../models/Book");
const Reservation = require("../models/Reservation");
const requireAuth = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");
const { ROLES } = require("../constants");

const studentOnly = [requireAuth, requireRole(ROLES.STUDENT)];
const librarianOnly = [requireAuth, requireRole(ROLES.LIBRARIAN)];

// بيرجّع نسخة لكل كتاب في القايمة (للتراجع أو للرفض)
async function restoreCopies(bookIds) {
  await Promise.all(
    bookIds.map((id) => Book.updateOne({ _id: id }, { $inc: { copiesAvailable: 1 } }))
  );
}

// POST /api/reservations  (student فقط)
// body: { bookIds: ["id1", "id2"] }
router.post("/", studentOnly, async (req, res) => {
  const reserved = []; // الكتب اللي اتنقصت فعلاً (علشان نرجعها لو حصل خطأ)
  try {
    const { bookIds } = req.body;
    if (!Array.isArray(bookIds) || bookIds.length === 0)
      return res.status(400).json({ message: "Your basket is empty" });

    const uniqueIds = [...new Set(bookIds)];
    if (!uniqueIds.every((id) => mongoose.isValidObjectId(id)))
      return res.status(400).json({ message: "Invalid book in basket" });

    const items = [];
    for (const id of uniqueIds) {
      // ينقص نسخة بشرط إن فيه نسخ متاحة، في خطوة واحدة (علشان ما يحصلش حجز زيادة)
      const book = await Book.findOneAndUpdate(
        { _id: id, copiesAvailable: { $gt: 0 } },
        { $inc: { copiesAvailable: -1 } },
        { new: true }
      );

      if (!book) {
        await restoreCopies(reserved); // نرجّع اللي نقصناه قبل كده
        const exists = await Book.findById(id);
        const msg = exists
          ? `"${exists.title}" is out of stock`
          : "One of the books no longer exists";
        return res.status(409).json({ message: msg });
      }

      reserved.push(book._id);
      items.push({ book: book._id, title: book.title });
    }

    const reservation = await Reservation.create({ user: req.userId, items });
    res.status(201).json(reservation);
  } catch (e) {
    await restoreCopies(reserved).catch(() => {});
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/reservations/mine  (student: طلباتي)
router.get("/mine", studentOnly, async (req, res) => {
  try {
    const list = await Reservation.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(list);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/reservations  (librarian: كل الطلبات)
router.get("/", librarianOnly, async (req, res) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const list = await Reservation.find(filter)
      .sort({ createdAt: -1 })
      .populate("user", "fullName studentId email");
    res.json(list);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// PATCH /api/reservations/:id  (librarian: approve أو reject)
// body: { status: "approved" | "rejected" }
router.patch("/:id", librarianOnly, async (req, res) => {
  try {
    const { status } = req.body;
    if (!["approved", "rejected"].includes(status))
      return res.status(400).json({ message: "Status must be approved or rejected" });
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(404).json({ message: "Reservation not found" });

    // نغيّر الحالة بس لو لسه pending (علشان الرفض ما يرجّعش النسخ مرتين)
    const reservation = await Reservation.findOneAndUpdate(
      { _id: req.params.id, status: "pending" },
      { status },
      { new: true }
    ).populate("user", "fullName studentId email");

    if (!reservation) {
      const exists = await Reservation.findById(req.params.id);
      if (!exists) return res.status(404).json({ message: "Reservation not found" });
      return res.status(409).json({ message: `Already ${exists.status}` });
    }

    if (status === "rejected") {
      await restoreCopies(reservation.items.map((i) => i.book));
    }

    res.json(reservation);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;