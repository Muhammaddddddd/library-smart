import { useEffect, useState } from "react";
import { getReviews, addReview } from "../services/bookService";
import { getUser } from "../utils/auth";

function Stars({ value }) {
  return <span className="stars">{"★".repeat(value)}{"☆".repeat(5 - value)}</span>;
}

// التقييمات: عرض كل التقييمات + فورم إضافة تقييم (للطلاب)
export default function Reviews({ bookId }) {
  const user = getUser();
  const canReview = user && user.role !== "librarian";
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getReviews(bookId).then(setReviews);
  }, [bookId]);

  const average = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (comment.trim().length < 3) {
      setError("Please write a short comment");
      return;
    }
    await addReview(bookId, {
      rating: Number(rating),
      comment: comment.trim(),
      userName: user.fullName || user.name || "Anonymous",
      userEmail: user.email,
    });
    setReviews(await getReviews(bookId));
    setComment("");
    setError("");
  }

  return (
    <section className="reviews">
      <h2>Reviews {average && <small>· {average} / 5 ({reviews.length})</small>}</h2>

      {canReview && (
        <form className="panel" onSubmit={handleSubmit} noValidate>
          <label>Your rating</label>
          <select value={rating} onChange={(e) => setRating(e.target.value)}>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} {n === 1 ? "star" : "stars"}</option>
            ))}
          </select>

          <label>Your comment</label>
          <textarea rows="3" value={comment} onChange={(e) => setComment(e.target.value)} />
          {error && <p className="error">{error}</p>}

          <button type="submit" className="btn btn-primary">Submit review</button>
        </form>
      )}

      {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
      {reviews.map((r) => (
        <div className="review" key={r.id}>
          <div className="review-head">
            <b>{r.userName}</b> <Stars value={r.rating} />
          </div>
          <p>{r.comment}</p>
        </div>
      ))}
    </section>
  );
}