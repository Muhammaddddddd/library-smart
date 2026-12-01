[1mdiff --git a/src/App.js b/src/App.js[m
[1mindex cb9dec7..ce01c9e 100644[m
[1m--- a/src/App.js[m
[1m+++ b/src/App.js[m
[36m@@ -10,6 +10,7 @@[m [mimport ProtectedRoute from "./components/ProtectedRoute";[m
 import { CartProvider } from "./context/CartContext";[m
 import "./styles.css";[m
 import Cart from "./pages/Cart";[m
[32m+[m[32mimport BookDetails from "./pages/BookDetails";[m
 [m
 function App() {[m
   return ([m
[36m@@ -25,6 +26,7 @@[m [mfunction App() {[m
           <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />[m
           <Route path="/books" element={<ProtectedRoute><Books /></ProtectedRoute>} />[m
           <Route path="/cart" element={<Cart />} />[m
[32m+[m[32m          <Route path="/books/:id" element={<BookDetails />} />[m
         </Routes>[m
       </CartProvider>[m
     </BrowserRouter>[m
[1mdiff --git a/src/components/BookCard.js b/src/components/BookCard.js[m
[1mindex baa5f6f..146b6c8 100644[m
[1m--- a/src/components/BookCard.js[m
[1m+++ b/src/components/BookCard.js[m
[36m@@ -1,23 +1,47 @@[m
[31m-import { Link } from "react-router-dom";[m
[32m+[m[32mimport { useState } from "react";[m
 [m
 export default function BookCard({ book }) {[m
[32m+[m[32m  const [showDescription, setShowDescription] = useState(false);[m
   const available = book.copiesAvailable > 0;[m
 [m
   return ([m
[31m-    <Link to={`/books/${book.id}`} className="card book-card">[m
[32m+[m[32m    <div[m
[32m+[m[32m      className="card book-card"[m
[32m+[m[32m      role="button"[m
[32m+[m[32m      tabIndex={0}[m
[32m+[m[32m      onClick={() => setShowDescription((prev) => !prev)}[m
[32m+[m[32m      onKeyDown={(e) => {[m
[32m+[m[32m        if (e.key === "Enter" || e.key === " ") {[m
[32m+[m[32m          e.preventDefault();[m
[32m+[m[32m          setShowDescription((prev) => !prev);[m
[32m+[m[32m        }[m
[32m+[m[32m      }}[m
[32m+[m[32m      style={{ cursor: "pointer" }}[m
[32m+[m[32m    >[m
       {book.coverImage ? ([m
         <img className="cover" src={book.coverImage} alt={`Cover of ${book.title}`} />[m
       ) : ([m
         <div className="cover cover-placeholder">{book.title.charAt(0)}</div>[m
       )}[m
[32m+[m
       <h3>{book.title}</h3>[m
       <p className="book-author">{book.author}</p>[m
       <p className="book-meta">{book.category}</p>[m
[32m+[m
       <span className={available ? "badge badge-ok" : "badge badge-out"}>[m
         {available[m
           ? `${book.copiesAvailable} of ${book.copiesTotal} available`[m
           : "No copies available"}[m
       </span>[m
[31m-    </Link>[m
[32m+[m
[32m+[m[32m      {showDescription && ([m
[32m+[m[32m        <div[m
[32m+[m[32m          className="book-description"[m
[32m+[m[32m          onClick={(e) => e.stopPropagation()}[m
[32m+[m[32m        >[m
[32m+[m[32m          <p>{book.description || "No description available for this book."}</p>[m
[32m+[m[32m        </div>[m
[32m+[m[32m      )}[m
[32m+[m[32m    </div>[m
   );[m
 }[m
\ No newline at end of file[m
[1mdiff --git a/src/components/Reviews.js b/src/components/Reviews.js[m
[1mindex 072a357..fb8ef14 100644[m
[1m--- a/src/components/Reviews.js[m
[1m+++ b/src/components/Reviews.js[m
[36m@@ -6,66 +6,117 @@[m [mfunction Stars({ value }) {[m
   return <span className="stars">{"★".repeat(value)}{"☆".repeat(5 - value)}</span>;[m
 }[m
 [m
[31m-// التقييمات: عرض كل التقييمات + فورم إضافة تقييم (للطلاب)[m
 export default function Reviews({ bookId }) {[m
   const user = getUser();[m
[31m-  const canReview = user && user.role !== "librarian";[m
[32m+[m[32m  const canReview = Boolean(user) && user.role !== "librarian";[m
   const [reviews, setReviews] = useState([]);[m
   const [rating, setRating] = useState(5);[m
   const [comment, setComment] = useState("");[m
   const [error, setError] = useState("");[m
[32m+[m[32m  const [submitting, setSubmitting] = useState(false);[m
 [m
   useEffect(() => {[m
[31m-    getReviews(bookId).then(setReviews);[m
[32m+[m[32m    if (!bookId) return;[m
[32m+[m[32m    let ignore = false;[m
[32m+[m[32m    getReviews(bookId).then((data) => {[m
[32m+[m[32m      if (!ignore) {[m
[32m+[m[32m        setReviews(Array.isArray(data) ? data : []);[m
[32m+[m[32m      }[m
[32m+[m[32m    });[m
[32m+[m[32m    return () => {[m
[32m+[m[32m      ignore = true;[m
[32m+[m[32m    };[m
   }, [bookId]);[m
 [m
   const average = reviews.length[m
[31m-    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)[m
[32m+[m[32m    ? (reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length).toFixed(1)[m
     : null;[m
 [m
   async function handleSubmit(e) {[m
     e.preventDefault();[m
[32m+[m[32m    setError("");[m
[32m+[m
[32m+[m[32m    if (!user) {[m
[32m+[m[32m      setError("Please log in first to add a review.");[m
[32m+[m[32m      return;[m
[32m+[m[32m    }[m
[32m+[m
     if (comment.trim().length < 3) {[m
[31m-      setError("Please write a short comment");[m
[32m+[m[32m      setError("Please write a short comment (at least 3 characters).");[m
       return;[m
     }[m
[31m-    await addReview(bookId, {[m
[31m-      rating: Number(rating),[m
[31m-      comment: comment.trim(),[m
[31m-      userName: user.fullName || user.name || "Anonymous",[m
[31m-      userEmail: user.email,[m
[31m-    });[m
[31m-    setReviews(await getReviews(bookId));[m
[31m-    setComment("");[m
[31m-    setError("");[m
[32m+[m
[32m+[m[32m    setSubmitting(true);[m
[32m+[m[32m    try {[m
[32m+[m[32m      const payload = {[m
[32m+[m[32m        rating: Number(rating),[m
[32m+[m[32m        comment: comment.trim(),[m
[32m+[m[32m        userName: user.fullName || user.name || "Anonymous",[m
[32m+[m[32m        userEmail: user.email,[m
[32m+[m[32m      };[m
[32m+[m
[32m+[m[32m      const saved = await addReview(bookId, payload);[m
[32m+[m[32m      const updatedList = await getReviews(bookId);[m
[32m+[m
[32m+[m[32m      if (Array.isArray(updatedList) && updatedList.length > 0) {[m
[32m+[m[32m        setReviews(updatedList);[m
[32m+[m[32m      } else {[m
[32m+[m[32m        setReviews((prev) => [[m
[32m+[m[32m          saved && typeof saved === "object"[m
[32m+[m[32m            ? { id: saved.id || saved._id || Date.now(), ...payload, ...saved }[m
[32m+[m[32m            : { id: Date.now(), ...payload },[m
[32m+[m[32m          ...prev,[m
[32m+[m[32m        ]);[m
[32m+[m[32m      }[m
[32m+[m
[32m+[m[32m      setComment("");[m
[32m+[m[32m      setRating(5);[m
[32m+[m[32m    } catch (err) {[m
[32m+[m[32m      setError(err?.message || "Failed to submit review.");[m
[32m+[m[32m    } finally {[m
[32m+[m[32m      setSubmitting(false);[m
[32m+[m[32m    }[m
   }[m
 [m
   return ([m
     <section className="reviews">[m
       <h2>Reviews {average && <small>· {average} / 5 ({reviews.length})</small>}</h2>[m
 [m
[31m-      {canReview && ([m
[32m+[m[32m      {canReview ? ([m
         <form className="panel" onSubmit={handleSubmit} noValidate>[m
[31m-          <label>Your rating</label>[m
[31m-          <select value={rating} onChange={(e) => setRating(e.target.value)}>[m
[32m+[m[32m          <label htmlFor="rating-select">Your rating</label>[m
[32m+[m[32m          <select[m
[32m+[m[32m            id="rating-select"[m
[32m+[m[32m            value={rating}[m
[32m+[m[32m            onChange={(e) => setRating(e.target.value)}[m
[32m+[m[32m          >[m
             {[5, 4, 3, 2, 1].map((n) => ([m
               <option key={n} value={n}>{n} {n === 1 ? "star" : "stars"}</option>[m
             ))}[m
           </select>[m
 [m
[31m-          <label>Your comment</label>[m
[31m-          <textarea rows="3" value={comment} onChange={(e) => setComment(e.target.value)} />[m
[32m+[m[32m          <label htmlFor="comment-box">Your comment</label>[m
[32m+[m[32m          <textarea[m
[32m+[m[32m            id="comment-box"[m
[32m+[m[32m            rows="3"[m
[32m+[m[32m            value={comment}[m
[32m+[m[32m            onChange={(e) => setComment(e.target.value)}[m
[32m+[m[32m          />[m
           {error && <p className="error">{error}</p>}[m
 [m
[31m-          <button type="submit" className="btn btn-primary">Submit review</button>[m
[32m+[m[32m          <button type="submit" className="btn btn-primary" disabled={submitting}>[m
[32m+[m[32m            {submitting ? "Submitting..." : "Submit review"}[m
[32m+[m[32m          </button>[m
         </form>[m
[32m+[m[32m      ) : ([m
[32m+[m[32m        !user && <p className="muted">Log in to add a review.</p>[m
       )}[m
 [m
       {reviews.length === 0 && <p className="muted">No reviews yet.</p>}[m
[31m-      {reviews.map((r) => ([m
[31m-        <div className="review" key={r.id}>[m
[32m+[m[32m      {reviews.map((r, idx) => ([m
[32m+[m[32m        <div className="review" key={r.id || r._id || idx}>[m
           <div className="review-head">[m
[31m-            <b>{r.userName}</b> <Stars value={r.rating} />[m
[32m+[m[32m            <b>{r.userName}</b> <Stars value={Number(r.rating || 0)} />[m
           </div>[m
           <p>{r.comment}</p>[m
         </div>[m
[1mdiff --git a/src/pages/Books.js b/src/pages/Books.js[m
[1mindex 3cf52b7..30b44b4 100644[m
[1m--- a/src/pages/Books.js[m
[1m+++ b/src/pages/Books.js[m
[36m@@ -2,28 +2,27 @@[m [mimport { useEffect, useMemo, useState } from "react";[m
 import { Link } from "react-router-dom";[m
 import { getUser } from "../utils/auth";[m
 import { ROLES } from "../constants";[m
[31m-import Reviews from "../components/Reviews";[m
 import { getBooks } from "../utils/books";[m
 import SearchBar from "../components/SearchBar";[m
 import BookCard from "../components/BookCard";[m
 [m
 export default function Books() {[m
[31m-  const [selectedBookId, setSelectedBookId] = useState(null);[m
   const user = getUser();[m
   const [books, setBooks] = useState([]);[m
   const [filters, setFilters] = useState({ query: "", category: "", availableOnly: false });[m
 [m
   useEffect(() => {[m
[31m-    getBooks().then(setBooks);[m
[32m+[m[32m    getBooks().then((data) => {[m
[32m+[m[32m      setBooks(Array.isArray(data) ? data : []);[m
[32m+[m[32m    });[m
   }, []);[m
 [m
   function handleFilterChange(name, value) {[m
[31m-    setFilters({ ...filters, [name]: value });[m
[32m+[m[32m    setFilters((prev) => ({ ...prev, [name]: value }));[m
   }[m
 [m
[31m-  // categories come from the data itself, so new books add new options automatically[m
   const categories = useMemo([m
[31m-    () => [...new Set(books.map((b) => b.category))].sort(),[m
[32m+[m[32m    () => [...new Set(books.map((b) => b.category).filter(Boolean))].sort(),[m
     [books][m
   );[m
 [m
[36m@@ -31,7 +30,7 @@[m [mexport default function Books() {[m
     const q = filters.query.trim().toLowerCase();[m
     return books.filter([m
       (b) =>[m
[31m-        (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)) &&[m
[32m+[m[32m        (!q || b.title?.toLowerCase().includes(q) || b.author?.toLowerCase().includes(q)) &&[m
         (!filters.category || b.category === filters.category) &&[m
         (!filters.availableOnly || b.copiesAvailable > 0)[m
     );[m
[36m@@ -63,22 +62,19 @@[m [mexport default function Books() {[m
         </div>[m
       ) : ([m
         <div className="book-grid">[m
[31m-          {results.map((b) => ([m
[31m-            <div key={b.id} className="book-item">[m
[31m-              <BookCard book={b} />[m
[31m-              <button[m
[31m-                type="button"[m
[31m-                className="btn"[m
[31m-                onClick={() => setSelectedBookId(b.id)}[m
[31m-              >[m
[31m-                Reviews[m
[31m-              </button>[m
[31m-            </div>[m
[31m-          ))}[m
[32m+[m[32m          {results.map((b) => {[m
[32m+[m[32m            const bookId = b.id || b._id;[m
[32m+[m[32m            return ([m
[32m+[m[32m              <div key={bookId} className="book-item">[m
[32m+[m[32m                <BookCard book={b} />[m
[32m+[m[32m                <Link to={`/books/${bookId}`} className="btn btn-primary">[m
[32m+[m[32m                  Reviews[m
[32m+[m[32m                </Link>[m
[32m+[m[32m              </div>[m
[32m+[m[32m            );[m
[32m+[m[32m          })}[m
         </div>[m
       )}[m
[31m-[m
[31m-      {selectedBookId && <Reviews bookId={selectedBookId} />}[m
     </div>[m
   );[m
 }[m
\ No newline at end of file[m
