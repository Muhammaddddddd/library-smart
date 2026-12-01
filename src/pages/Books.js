import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getUser } from "../utils/auth";
import { ROLES } from "../constants";
import Reviews from "../components/Reviews";
import { getBooks } from "../utils/books";
import SearchBar from "../components/SearchBar";
import BookCard from "../components/BookCard";

export default function Books() {
  const [selectedBookId, setSelectedBookId] = useState(null);
  const user = getUser();
  const [books, setBooks] = useState([]);
  const [filters, setFilters] = useState({ query: "", category: "", availableOnly: false });

  useEffect(() => {
    getBooks().then(setBooks);
  }, []);

  function handleFilterChange(name, value) {
    setFilters({ ...filters, [name]: value });
  }

  // categories come from the data itself, so new books add new options automatically
  const categories = useMemo(
    () => [...new Set(books.map((b) => b.category))].sort(),
    [books]
  );

  const results = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return books.filter(
      (b) =>
        (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)) &&
        (!filters.category || b.category === filters.category) &&
        (!filters.availableOnly || b.copiesAvailable > 0)
    );
  }, [books, filters]);

  return (
    <div className="profile">
      <h1>Books</h1>

      <SearchBar
        query={filters.query}
        category={filters.category}
        availableOnly={filters.availableOnly}
        categories={categories}
        onChange={handleFilterChange}
      />

      {user?.role === ROLES.LIBRARIAN && (
        <p><Link to="/books/new">+ Add a new book</Link></p>
      )}

      <p className="result-count">
        {results.length} {results.length === 1 ? "book" : "books"} found
      </p>

      {results.length === 0 ? (
        <div className="card">
          <p>No books match your search. Try a different title, author or category.</p>
        </div>
      ) : (
        <div className="book-grid">
          {results.map((b) => (
            <div key={b.id} className="book-item">
              <BookCard book={b} />
              <button
                type="button"
                className="btn"
                onClick={() => setSelectedBookId(b.id)}
              >
                Reviews
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedBookId && <Reviews bookId={selectedBookId} />}
    </div>
  );
}