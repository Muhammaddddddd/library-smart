// Data layer for books.
// Right now it reads/writes localStorage. Every function is async on purpose:
// when the backend is ready, only the bodies below change to fetch(...),
// the pages that call these functions stay exactly the same.

const BOOKS_KEY = "sl_books_v2";

const SEED_BOOKS = [
  { id: "b1", title: "Clean Code", author: "Robert C. Martin", category: "Programming", isbn: "9780132350884", description: "A handbook of agile software craftsmanship.", copiesTotal: 5, copiesAvailable: 3, coverImage: "/images/clean-code.jpg", createdAt: "2026-11-01T10:00:00Z" },
  { id: "b2", title: "Introduction to Algorithms", author: "Thomas H. Cormen", category: "Programming", isbn: "9780262046305", description: "The standard reference on algorithms.", copiesTotal: 4, copiesAvailable: 0, coverImage: "/images/intro-algorithms.jpg", createdAt: "2026-11-02T10:00:00Z" },
  { id: "b3", title: "A Brief History of Time", author: "Stephen Hawking", category: "Science", isbn: "9780553380163", description: "From the Big Bang to black holes.", copiesTotal: 3, copiesAvailable: 2, coverImage: "/images/brief-history-of-time.jpg", createdAt: "2026-11-03T10:00:00Z" },
  { id: "b4", title: "Sapiens", author: "Yuval Noah Harari", category: "History", isbn: "9780062316110", description: "A brief history of humankind.", copiesTotal: 6, copiesAvailable: 6, coverImage: "/images/sapiens.jpg", createdAt: "2026-11-04T10:00:00Z" },
  { id: "b5", title: "The Alchemist", author: "Paulo Coelho", category: "Novels", isbn: "9780062315007", description: "A shepherd's journey to find his destiny.", copiesTotal: 4, copiesAvailable: 1, coverImage: "/images/the-alchemist.jpg", createdAt: "2026-11-05T10:00:00Z" },
  { id: "b6", title: "The Lean Startup", author: "Eric Ries", category: "Business", isbn: "9780307887894", description: "How to build a business with continuous innovation.", copiesTotal: 2, copiesAvailable: 2, coverImage: "/images/lean-startup.jpg", createdAt: "2026-11-06T10:00:00Z" },
];

function readBooks() {
  const raw = localStorage.getItem(BOOKS_KEY);
  if (!raw) {
    localStorage.setItem(BOOKS_KEY, JSON.stringify(SEED_BOOKS));
    return [...SEED_BOOKS];
  }
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function getBooks() {
  return readBooks();
}

export async function getBook(id) {
  return readBooks().find((b) => b.id === id) || null;
}