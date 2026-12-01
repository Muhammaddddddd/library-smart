import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getBooks } from "../utils/books";
import Reviews from "../components/Reviews";

export default function BookDetails() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    setLoading(true);

    getBooks()
      .then((list) => {
        if (ignore) return;
        const items = Array.isArray(list) ? list : [];
        const found =
          items.find((item) => String(item.id || item._id) === String(id)) || null;
        setBook(found);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="profile">
        <div className="card">
          <p>Loading book...</p>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="profile">
        <div className="card">
          <p>Book not found.</p>
          <Link to="/books" className="btn">Back to Books</Link>
        </div>
      </div>
    );
  }

  const bookId = book.id || book._id;
  const available = book.copiesAvailable > 0;

  return (
    <div className="profile book-details-page">
      <p><Link to="/books">← Back to Books</Link></p>

      <div className="card book-details-card">
        {book.coverImage ? (
          <img className="cover" src={book.coverImage} alt={`Cover of ${book.title}`} />
        ) : (
          <div className="cover cover-placeholder">{book.title?.charAt(0) || "B"}</div>
        )}

        <h1>{book.title}</h1>
        <p className="book-author"><strong>Author:</strong> {book.author}</p>
        <p className="book-meta"><strong>Category:</strong> {book.category}</p>

        <span className={available ? "badge badge-ok" : "badge badge-out"}>
          {available
            ? `${book.copiesAvailable} of ${book.copiesTotal} available`
            : "No copies available"}
        </span>

        <div className="book-description">
          <h3>Description</h3>
          <p>{book.description || "No description available for this book."}</p>
        </div>
      </div>

      <Reviews bookId={bookId} />
    </div>
  );
}