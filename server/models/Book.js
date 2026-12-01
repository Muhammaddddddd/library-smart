const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 2 },
    author: { type: String, required: true, trim: true, minlength: 2 },
    category: { type: String, required: true, trim: true },
    isbn: { type: String, trim: true, default: "" },
    description: { type: String, default: "" },
    coverImage: { type: String, default: "" },
    copiesTotal: { type: Number, required: true, min: 0 },
    copiesAvailable: { type: Number, required: true, min: 0 },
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

module.exports = mongoose.model("Book", bookSchema);