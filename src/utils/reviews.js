import { api } from "./auth";

export async function getReviews(bookId) {
  return api(`/api/reviews/book/${bookId}`, { auth: true });
}

// { rating, comment } — لو الطالب قيّم قبل كده بيتحدّث تقييمه
export async function addReview(bookId, { rating, comment }) {
  return api(`/api/reviews/book/${bookId}`, {
    method: "PUT",
    auth: true,
    body: { rating: Number(rating), comment },
  });
}

export async function deleteReview(id) {
  return api(`/api/reviews/${id}`, { method: "DELETE", auth: true });
}
