const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const requireAuth = require("../middleware/auth");
const { FACULTIES, LIBRARY_DEPARTMENTS, ROLES } = require("../constants");

const EMAIL_RE = /^\S+@\S+\.\S+$/;

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { fullName = "", studentId = "", email = "", role, faculty = "", department = "", password = "", librarianCode = "" } = req.body;

    if (fullName.trim().length < 3) return res.status(400).json({ message: "Full name must be at least 3 characters" });
    if (!/^\d{6,10}$/.test(studentId)) return res.status(400).json({ message: "ID must be 6 to 10 digits" });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ message: "Enter a valid email address" });
    if (password.length < 6 || !/\d/.test(password))
      return res.status(400).json({ message: "Password must be at least 6 characters and include a number" });
    if (!Object.values(ROLES).includes(role)) return res.status(400).json({ message: "Invalid role" });
    if (role === ROLES.STUDENT && !FACULTIES.includes(faculty))
      return res.status(400).json({ message: "Please choose your faculty" });
    if (role === ROLES.LIBRARIAN && !LIBRARY_DEPARTMENTS.includes(department))
      return res.status(400).json({ message: "Please choose your department" });

    // تسجيل الـ librarian محتاج كود سري من الـ .env (LIBRARIAN_CODE)
    if (role === ROLES.LIBRARIAN) {
      const secret = process.env.LIBRARIAN_CODE;
      if (!secret) return res.status(403).json({ message: "Librarian sign-up is disabled" });
      if (librarianCode !== secret) return res.status(403).json({ message: "Wrong librarian code" });
    }

    const cleanEmail = email.trim().toLowerCase();
    if (await User.findOne({ $or: [{ email: cleanEmail }, { studentId }] }))
      return res.status(409).json({ message: "Email or ID is already registered" });

    await User.create({
      fullName: fullName.trim(),
      studentId,
      email: cleanEmail,
      role,
      faculty: role === ROLES.STUDENT ? faculty : "",
      department: role === ROLES.LIBRARIAN ? department : "",
      libraryCard: "LIB-" + studentId,
      password: await bcrypt.hash(password, 10),
    });

    res.status(201).json({ message: "Account created" });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: "Email or ID is already registered" });
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email = "", password = "" } = req.body;

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: "Incorrect email or password" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/auth/profile
router.get("/profile", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user });
});

// PUT /api/auth/profile
router.put("/profile", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const { fullName, phone = "", faculty, department, interests = "", photoUrl } = req.body;

    if (!fullName || fullName.trim().length < 3)
      return res.status(400).json({ message: "Full name must be at least 3 characters" });
    if (phone && !/^\d{10,15}$/.test(phone))
      return res.status(400).json({ message: "Phone must be 10 to 15 digits" });

    user.fullName = fullName.trim();
    user.phone = phone;

    // الصورة بتتبعت كـ data URL (base64) وتتحفظ مع اليوزر؛ "" معناها شيل الصورة
    if (photoUrl !== undefined) {
      if (photoUrl !== "" && !/^data:image\/(png|jpeg|webp);base64,/.test(photoUrl))
        return res.status(400).json({ message: "Photo must be a PNG, JPEG or WEBP image" });
      if (photoUrl.length > 1_500_000)
        return res.status(400).json({ message: "Photo is too large" });
      user.photoUrl = photoUrl;
    }

    if (user.role === ROLES.STUDENT) {
      if (!FACULTIES.includes(faculty))
        return res.status(400).json({ message: "Please choose your faculty" });
      user.faculty = faculty;
      user.interests = interests.trim();
    } else {
      if (!LIBRARY_DEPARTMENTS.includes(department))
        return res.status(400).json({ message: "Please choose your department" });
      user.department = department;
    }

    await user.save();
    res.json({ user });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;