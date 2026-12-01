require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const { MONGO_URI, PORT = 5000, CLIENT_URL = "http://localhost:3000" } = process.env;

const app = express();
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json({ limit: "3mb" })); // صور الأغلفة والبروفايل base64 (حد الصورة 1MB)

let conn = null;
function connectDB() {
  if (!conn) {
    conn = mongoose.connect(MONGO_URI).then(() => console.log("MongoDB connected")).catch((e) => {
      conn = null;
      throw e;
    });
  }
  return conn;
}

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ message: "Database connection failed" });
  }
});

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/books", require("./routes/books"));
app.use("/api/reservations", require("./routes/reservations"));
app.use("/api/reviews", require("./routes/reviews"));

if (require.main === module) {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

module.exports = app;