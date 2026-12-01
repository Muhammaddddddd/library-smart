const mongoose = require("mongoose");

// reserved  = الطالب أكد الحجز والكتاب محجوز له
// returned  = الـ librarian سجّل رجوع الكتاب -> النسخ بترجع للمتاح
// cancelled = الحجز اتلغى (من الطالب أو الـ librarian) -> النسخ بترجع للمتاح
const STATUSES = ["reserved", "returned", "cancelled"];

const reservationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        book: { type: mongoose.Schema.Types.ObjectId, ref: "Book" },
        // snapshot: لو الكتاب اتمسح بعدين يفضل الاسم ظاهر في السجل
        title: { type: String, required: true },
        author: { type: String, default: "" },
        qty: { type: Number, required: true, min: 1, default: 1 },
      },
    ],
    status: { type: String, enum: STATUSES, default: "reserved" },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

reservationSchema.index({ user: 1, createdAt: -1 });
reservationSchema.index({ status: 1, createdAt: -1 });
reservationSchema.index({ "items.book": 1, status: 1 });

const Reservation = mongoose.model("Reservation", reservationSchema);
Reservation.STATUSES = STATUSES;
module.exports = Reservation;
