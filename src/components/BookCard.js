import { Link } from "react-router-dom";

export default function BookCard({ book }) {
  const available = book.copiesAvailable > 0;

  return (
    <Link to={`/books/${book.id}`} className="card book-card">
      {book.coverImage ? (
        <img className="cover" src={book.coverImage} alt={`Cover of ${book.title}`} />
      ) : (
        <div className="cover cover-placeholder">{book.title.charAt(0)}</div>
      )}
      <h3>{book.title}</h3>
      <p className="book-author">{book.author}</p>
      <p className="book-meta">{book.category}</p>
      <span className={available ? "badge badge-ok" : "badge badge-out"}>
        {available
          ? `${book.copiesAvailable} of ${book.copiesTotal} available`
          : "No copies available"}
      </span>
    </Link>
  );
}