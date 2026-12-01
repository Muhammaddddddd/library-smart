import { useEffect, useState } from "react";
import { getReviews, addReview } from "../utils/reviews";
import { getUser } from "../utils/auth";

function Stars({ value }) {
  return <span className="stars">{"★".repeat(value)}{"☆".repeat(5 - value)}</span>;
}

export default function Reviews({ bookId }) {
  const user = getUser();
  const canReview = Boolean(user) && user.role !== "librarian";
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!bookId) return;
    let ignore = false;
    getReviews(bookId).catch(() => []).then((data) => {
      if (!ignore) {
        setReviews(Array.isArray(data) ? data : []);
      }
    });
    return () => {
      ignore = true;
    };
  }, [bookId]);

  const average = reviews.length
    ? (reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length).toFixed(1)
    : null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!user) {
      setError("Please log in first to add a review.");
      return;
    }

    if (comment.trim().length < 3) {
      setError("Please write a short comment (at least 3 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        rating: Number(rating),
        comment: comment.trim(),
        userName: user.fullName || user.name || "Anonymous",
        userEmail: user.email,
      };

      const saved = await addReview(bookId, payload);
      const updatedList = await getReviews(bookId);

      if (Array.isArray(updatedList) && updatedList.length > 0) {
        setReviews(updatedList);
      } else {
        setReviews((prev) => [
          saved && typeof saved === "object"
            ? { id: saved.id || saved._id || Date.now(), ...payload, ...saved }
            : { id: Date.now(), ...payload },
          ...prev,
        ]);
      }

      setComment("");
      setRating(5);
    } catch (err) {
      setError(err?.message || "Failed to submit review.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="reviews">
      <h2>Reviews {average && <small>· {average} / 5 ({reviews.length})</small>}</h2>

      {canReview ? (
        <form className="panel" onSubmit={handleSubmit} noValidate>
          <label htmlFor="rating-select">Your rating</label>
          <select
            id="rating-select"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} {n === 1 ? "star" : "stars"}</option>
            ))}
          </select>

          <label htmlFor="comment-box">Your comment</label>
          <textarea
            id="comment-box"
            rows="3"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          {error && <p className="error">{error}</p>}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit review"}
          </button>
        </form>
      ) : (
        !user && <p className="muted">Log in to add a review.</p>
      )}

      {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
      {reviews.map((r, idx) => (
        <div className="review" key={r.id || r._id || idx}>
          <div className="review-head">
            <b>{r.userName}</b> <Stars value={Number(r.rating || 0)} />
          </div>
          <p>{r.comment}</p>
        </div>
      ))}
    </section>
  );
}