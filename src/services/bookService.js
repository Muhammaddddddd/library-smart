// طبقة البيانات: دلوقتي بتحفظ في localStorage علشان الأسبوع الثاني (عرض المكونات).
// في الأسبوع الثالث بنبدّل جوه الملف ده بس بـ fetch للـ API، والصفحات متتغيرش
// لأن كل الدوال async أصلاً.

const BOOKS_KEY = "books";
const REVIEWS_KEY = "reviews";
const CART_KEY = "cart";
const RESERVATIONS_KEY = "reservations";

const SEED_BOOKS = [
  { id: "b1", title: "Introduction to Algorithms", author: "Thomas H. Cormen", category: "Computer Science", description: "A comprehensive textbook on algorithms and data structures.", copies: 3, image: "" },
  { id: "b2", title: "Clean Code", author: "Robert C. Martin", category: "Computer Science", description: "A handbook of good practices for writing readable code.", copies: 2, image: "" },
  { id: "b3", title: "Database System Concepts", author: "Abraham Silberschatz", category: "Computer Science", description: "Core concepts of relational and modern database systems.", copies: 4, image: "" },
  { id: "b4", title: "Advanced Engineering Mathematics", author: "Erwin Kreyszig", category: "Engineering", description: "Mathematics topics used across engineering fields.", copies: 5, image: "" },
  { id: "b5", title: "Principles of Marketing", author: "Philip Kotler", category: "Business", description: "An introduction to marketing concepts and strategy.", copies: 2, image: "" },
  { id: "b6", title: "Campbell Biology", author: "Lisa A. Urry", category: "Science", description: "A widely used introductory biology textbook.", copies: 0, image: "" },
];

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function notifyCart() {
  // الـ Navbar بيسمع للحدث ده علشان يحدّث عدد الكتب في السلة
  window.dispatchEvent(new Event("cart-updated"));
}

function loadBooks() {
  const books = read(BOOKS_KEY, null);
  if (books) return books;
  write(BOOKS_KEY, SEED_BOOKS);
  return SEED_BOOKS;
}

/* ===================== الكتب ===================== */

export async function getBooks() {
  return loadBooks();
}

export async function getBook(id) {
  return loadBooks().find((b) => b.id === id) || null;
}

export async function searchBooks({ query = "", category = "" } = {}) {
  const q = query.trim().toLowerCase();
  return loadBooks().filter((b) => {
    const matchesText = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);
    const matchesCategory = !category || b.category === category;
    return matchesText && matchesCategory;
  });
}

export async function getCategories() {
  return [...new Set(loadBooks().map((b) => b.category))].sort();
}

export async function createBook(data) {
  const books = loadBooks();
  const book = { ...data, id: newId() };
  write(BOOKS_KEY, [book, ...books]);
  return book;
}

export async function updateBook(id, data) {
  const books = loadBooks().map((b) => (b.id === id ? { ...b, ...data, id } : b));
  write(BOOKS_KEY, books);
  return books.find((b) => b.id === id) || null;
}

export async function deleteBook(id) {
  write(BOOKS_KEY, loadBooks().filter((b) => b.id !== id));
  write(REVIEWS_KEY, read(REVIEWS_KEY, []).filter((r) => r.bookId !== id));
  write(CART_KEY, read(CART_KEY, []).filter((bookId) => bookId !== id));
  notifyCart();
}

/* ===================== التقييمات ===================== */

export async function getReviews(bookId) {
  return read(REVIEWS_KEY, []).filter((r) => r.bookId === bookId);
}

// تقييم واحد لكل مستخدم على كل كتاب: لو قيّم قبل كده نحدّث تقييمه
export async function addReview(bookId, { rating, comment, userName, userEmail }) {
  const reviews = read(REVIEWS_KEY, []);
  const existing = reviews.find((r) => r.bookId === bookId && r.userEmail === userEmail);
  const date = new Date().toISOString();
  if (existing) {
    existing.rating = rating;
    existing.comment = comment;
    existing.date = date;
    write(REVIEWS_KEY, reviews);
  } else {
    write(REVIEWS_KEY, [...reviews, { id: newId(), bookId, rating, comment, userName, userEmail, date }]);
  }
}

/* ===================== سلة الحجز ===================== */

export async function getCart() {
  const ids = read(CART_KEY, []);
  const books = loadBooks();
  return ids.map((id) => books.find((b) => b.id === id)).filter(Boolean);
}

export async function addToCart(bookId) {
  const book = loadBooks().find((b) => b.id === bookId);
  if (!book) return { ok: false, message: "Book not found" };
  if (book.copies <= 0) return { ok: false, message: "No copies available right now" };
  const ids = read(CART_KEY, []);
  if (ids.includes(bookId)) return { ok: false, message: "Already in your basket" };
  write(CART_KEY, [...ids, bookId]);
  notifyCart();
  return { ok: true, message: "Added to your reservation basket" };
}

export async function removeFromCart(bookId) {
  write(CART_KEY, read(CART_KEY, []).filter((id) => id !== bookId));
  notifyCart();
}

// يثبّت الحجز: يقلل عدد النسخ المتاحة ويفضّي السلة
export async function submitReservation(userEmail) {
  const items = await getCart();
  if (items.length === 0) return { ok: false, message: "Your basket is empty" };
  const unavailable = items.find((b) => b.copies <= 0);
  if (unavailable) return { ok: false, message: `"${unavailable.title}" is no longer available` };

  const ids = items.map((b) => b.id);
  write(BOOKS_KEY, loadBooks().map((b) => (ids.includes(b.id) ? { ...b, copies: b.copies - 1 } : b)));
  write(RESERVATIONS_KEY, [...read(RESERVATIONS_KEY, []), { id: newId(), userEmail, bookIds: ids, date: new Date().toISOString(), status: "pending" }]);
  write(CART_KEY, []);
  notifyCart();
  return { ok: true, message: "Reservation submitted. The librarian will confirm it." };
}
