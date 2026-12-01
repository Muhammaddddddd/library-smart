import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getUser } from "../utils/auth";
import BookForm from "../components/BookForm";
import { ROLES } from "../constants";
import { getBooks } from "../utils/books";
import { useCart } from "../context/CartContext";
import BookCard from "../components/BookCard";

export default function Home() {
  const user = getUser();
  const { items } = useCart();
  const [books, setBooks] = useState([]);

  useEffect(() => {
    getBooks().then(setBooks);
  }, []);

  const isLibrarian = user?.role === ROLES.LIBRARIAN;
  const firstName = user?.fullName?.split(" ")[0] || "Guest";

  const totalCopies = books.reduce((sum, b) => sum + b.copiesAvailable, 0);
  const outOfStock = books.filter((b) => b.copiesAvailable === 0).length;
  const latest = [...books]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);

  return (
    <div className="profile">
      <h1>Welcome, {firstName}</h1>

      <div className="stats">
        {isLibrarian ? (
          <>
            <div className="card stat"><strong>{books.length}</strong><span>Titles in catalog</span></div>
            <div className="card stat"><strong>{totalCopies}</strong><span>Copies on the shelf</span></div>
            <div className="card stat"><strong>{outOfStock}</strong><span>Titles out of stock</span></div>
          </>
        ) : (
          <>
            <div className="card stat"><strong>{books.length}</strong><span>Titles in catalog</span></div>
            <div className="card stat"><strong>{totalCopies}</strong><span>Copies available now</span></div>
            <div className="card stat"><strong>{items.length}</strong><span>Books in your cart</span></div>
          </>
        )}
      </div>

      {isLibrarian && (
        <BookForm
          submitLabel="Add Book"
          onSubmit={(bookData) => console.log("New book:", bookData)}
        />
      )}

      <div className="quick-links">
        <Link to="/books" className="btn">Browse books</Link>
        {isLibrarian ? (
          <Link to="/books/new" className="btn">Add a new book</Link>
        ) : (
          <Link to="/cart" className="btn">Open my cart</Link>
        )}
      </div>

      <h2>Recently added</h2>
      <div className="book-grid">
        {latest.map((b) => (
          <BookCard key={b.id} book={b} />
        ))}
      </div>
    </div>
  );
}