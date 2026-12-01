import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getUser } from "../utils/auth";
import { getBooks } from "../utils/books";
import { createReservation } from "../utils/reservations";
import { useCart } from "../context/CartContext";

// small buttons inside the table (the global button style is full width)
const smallBtn = { width: "auto", marginTop: 0, padding: "4px 12px" };

export default function Cart() {
  const user = getUser();
  const { items, count, addToCart, decreaseQty, removeFromCart, removeItems, clearCart } =
    useCart();

  const [books, setBooks] = useState({}); // bookId -> latest book data
  const [message, setMessage] = useState(null); // { type: "success" | "error", text }
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getBooks().then((list) => {
      const map = {};
      list.forEach((b) => {
        map[b.id] = b;
      });
      setBooks(map);
    });
  }, []);

  async function handleSubmit() {
    setSubmitting(true);
    setMessage(null);
    try {
      // check availability again at the moment of sending
      const fresh = await getBooks();
      const sendable = [];
      const blocked = [];
      items.forEach((item) => {
        const book = fresh.find((b) => b.id === item.id);
        if (book && book.copiesAvailable >= item.qty) sendable.push(item);
        else blocked.push(item);
      });

      if (sendable.length === 0) {
        setMessage({
          type: "error",
          text: "None of the books in your cart are available right now.",
        });
        return;
      }

      await createReservation(user, sendable);
      removeItems(sendable.map((i) => i.id));

      let text = "Your request was sent to the librarian.";
      if (blocked.length > 0) {
        text +=
          " Not sent because there are not enough copies: " +
          blocked.map((i) => i.title).join(", ") +
          ".";
      }
      setMessage({ type: "success", text });
    } catch (err) {
      setMessage({ type: "error", text: err.message || "Could not send your request" });
    } finally {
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

  return (
    <div className="profile">
      <h1>Your cart</h1>

      {message && <p className={message.type}>{message.text}</p>}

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
                      <button
                        type="button"
                        style={smallBtn}
                        onClick={() => decreaseQty(item.id)}
                      >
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
                      <button
                        type="button"
                        style={smallBtn}
                        onClick={() => removeFromCart(item.id)}
                      >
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

          <button type="button" onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Sending..." : "Send request to librarian"}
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