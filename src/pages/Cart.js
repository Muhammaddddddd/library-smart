import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getBooks } from "../utils/books";
import { createReservation } from "../utils/reservations";
import { logout } from "../utils/auth";
import { useCart } from "../context/CartContext";

// small buttons inside the table (the global button style is full width)
const smallBtn = { width: "auto", marginTop: 0, padding: "4px 12px" };

export default function Cart() {
  const navigate = useNavigate();
  const { items, count, addToCart, decreaseQty, removeFromCart, clearCart } = useCart();

  const [books, setBooks] = useState({}); // bookId -> latest book data
  const [message, setMessage] = useState(null); // { type: "success" | "error", text }
  const [submitting, setSubmitting] = useState(false);

  function loadBooks() {
    return getBooks()
      .then((list) => {
        const map = {};
        list.forEach((b) => {
          map[b.id] = b;
        });
        setBooks(map);
      })
      .catch(() => {});
  }

  useEffect(() => {
    loadBooks();
  }, []);

  // Confirm = الحجز اتم على طول (مفيش request بيروح للـ librarian)
  async function handleConfirm() {
    setSubmitting(true);
    setMessage(null);
    try {
      await createReservation(items);
      clearCart();
      setMessage({
        type: "success",
        text: "Your reservation is confirmed. You can see it in My reservations.",
      });
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/login");
        return;
      }
      // مثال: Only 1 copies of "Clean Code" are available
      setMessage({ type: "error", text: err.message || "Could not confirm your reservation" });
    } finally {
      await loadBooks(); // نحدّث الأرقام بعد النجاح أو الفشل
      setSubmitting(false);
    }
  }

  function statusOf(item) {
    const book = books[item.id];
    if (!book) return { text: "Checking...", color: "inherit" };
    if (book.copiesAvailable === 0) return { text: "Not available", color: "#8b1a1a" };
    if (book.copiesAvailable < item.qty)
      return { text: `Only ${book.copiesAvailable} left`, color: "#8b1a1a" };
    return { text: "Available", color: "#3d5a2a" };
  }

  const hasProblem = items.some((i) => {
    const b = books[i.id];
    return !b || b.copiesAvailable < i.qty;
  });

  return (
    <div className="profile">
      <h1>Your cart</h1>

      {message && (
        <p className={message.type}>
          {message.text}{" "}
          {message.type === "success" && <Link to="/my-reservations">View my reservations</Link>}
        </p>
      )}

      {items.length === 0 ? (
        <div className="card">
          <p>Your cart is empty.</p>
          <p>
            <Link to="/books">Browse books</Link> and add the ones you want to reserve.
          </p>
        </div>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>Book</th>
                <th>Copies</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const book = books[item.id];
                const status = statusOf(item);
                return (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.title}</strong>
                      <br />
                      {item.author}
                    </td>
                    <td>
                      <button type="button" style={smallBtn} onClick={() => decreaseQty(item.id)}>
                        -
                      </button>{" "}
                      {item.qty}{" "}
                      <button
                        type="button"
                        style={smallBtn}
                        disabled={!book || item.qty >= book.copiesAvailable}
                        onClick={() => addToCart(book)}
                      >
                        +
                      </button>
                    </td>
                    <td style={{ color: status.color }}>{status.text}</td>
                    <td>
                      <button type="button" style={smallBtn} onClick={() => removeFromCart(item.id)}>
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <p>
            {count} {count === 1 ? "book" : "books"} in your cart
          </p>

          {hasProblem && (
            <p className="error">
              Some books are not available in the quantity you chose. Fix them before confirming.
            </p>
          )}

          <button type="button" onClick={handleConfirm} disabled={submitting || hasProblem}>
            {submitting ? "Confirming..." : "Confirm reservation"}
          </button>
          <button
            type="button"
            style={{ ...smallBtn, marginTop: "12px" }}
            onClick={clearCart}
          >
            Clear cart
          </button>
        </>
      )}
    </div>
  );
}
