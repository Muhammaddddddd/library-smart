import { useState } from "react";

export default function BookCard({ book }) {
  const [showDescription, setShowDescription] = useState(false);
  const available = book.copiesAvailable > 0;

  return (
    <div
      className="card book-card"
      role="button"
      tabIndex={0}
      onClick={() => setShowDescription((prev) => !prev)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setShowDescription((prev) => !prev);
        }
      }}
      style={{ cursor: "pointer" }}
    >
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

      {showDescription && (
        <div
          className="book-description"
          onClick={(e) => e.stopPropagation()}
        >
          <p>{book.description || "No description available for this book."}</p>
        </div>
      )}
    </div>
  );
}