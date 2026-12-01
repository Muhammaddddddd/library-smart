const mongoose = require("mongoose");
const { ROLES } = require("../constants");

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, minlength: 3 },
    studentId: { type: String, required: true, unique: true, match: /^\d{6,10}$/ },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    role: { type: String, enum: Object.values(ROLES), default: ROLES.STUDENT },
    faculty: { type: String, default: "" },
    department: { type: String, default: "" },
    phone: { type: String, default: "" },
    interests: { type: String, default: "" },
    libraryCard: { type: String },
    photoUrl: { type: String, default: "" },
    password: { type: String, required: true, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        delete ret.password;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model("User", userSchema);