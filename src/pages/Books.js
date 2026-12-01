import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getUser } from "../utils/auth";
import { ROLES } from "../constants";
import { getBooks } from "../utils/books";
import { useCart } from "../context/CartContext";
import SearchBar from "../components/SearchBar";
import BookCard from "../components/BookCard";
import DeleteBookButton from "../components/DeleteBookButton";

export default function Books() {
  const user = getUser();
  const { addToCart, isInCart } = useCart();
  const [books, setBooks] = useState([]);
  const [notice, setNotice] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [filters, setFilters] = useState({ query: "", category: "", availableOnly: false });

  useEffect(() => {
    getBooks()
      .then((data) => setBooks(Array.isArray(data) ? data : []))
      .catch(() => setBooks([]));
  }, []);

  function handleDeleted(id) {
    setBooks((prev) => prev.filter((x) => (x.id || x._id) !== id));
    setErrorMsg("");
    setNotice("Book deleted");
  }

  function handleFilterChange(name, value) {
    setFilters((prev) => ({ ...prev, [name]: value }));
  }

  function handleAdd(book) {
    const ok = addToCart(book);
    setNotice(ok ? `"${book.title}" added to your basket` : "Could not add this book");
  }

  const categories = useMemo(
    () => [...new Set(books.map((b) => b.category).filter(Boolean))].sort(),
    [books]
  );

  const results = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return books.filter(
      (b) =>
        (!q || b.title?.toLowerCase().includes(q) || b.author?.toLowerCase().includes(q)) &&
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

      {notice && <p className="success">{notice}</p>}
      {errorMsg && <p className="error">{errorMsg}</p>}

      <p className="result-count">
        {results.length} {results.length === 1 ? "book" : "books"} found
      </p>

      {results.length === 0 ? (
        <div className="card">
          <p>No books match your search. Try a different title, author or category.</p>
        </div>
      ) : (
        <div className="book-grid">
          {results.map((b) => {
            const bookId = b.id || b._id;
            const outOfStock = b.copiesAvailable < 1;
            const inCart = isInCart(bookId);
            return (
              <div key={bookId} className="book-item">
                <BookCard book={b} />

                {user?.role === ROLES.STUDENT && (
                  <button
                    className="btn btn-primary"
                    disabled={outOfStock || inCart}
                    onClick={() => handleAdd(b)}
                  >
                    {outOfStock ? "Out of stock" : inCart ? "In basket" : "Add to cart"}
                  </button>
                )}

                <Link to={`/books/${bookId}`} className="btn btn-outline">
                  Reviews
                </Link>

                {user?.role === ROLES.LIBRARIAN && (
                  <>
                    <Link to={`/books/${bookId}/edit`} className="btn">
                      Edit
                    </Link>
                    <DeleteBookButton
                      book={{ id: bookId, title: b.title }}
                      onDeleted={handleDeleted}
                      onError={setErrorMsg}
                    />
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}