import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCart, removeFromCart, submitReservation } from "../services/bookService";
import { getUser } from "../utils/auth";


export default function Cart() {
  const user = getUser();
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getCart().then(setItems);
  }, []);

  async function handleRemove(id) {
    await removeFromCart(id);
    setItems(await getCart());
  }

  async function handleSubmit() {
    const result = await submitReservation(user.email);
    if (result.ok) {
      setMessage(result.message);
      setError("");
    } else {
      setError(result.message);
      setMessage("");
    }
    setItems(await getCart());
  }

  return (
    <>
      
      <div className="container narrow">
        <h1>Reservation basket</h1>

        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}

        {items.length === 0 ? (
          <p className="muted">
            Your basket is empty. <Link to="/books">Browse books</Link>
          </p>
        ) : (
          <>
            <div className="panel">
              {items.map((b) => (
                <div className="cart-row" key={b.id}>
                  <div>
                    <b>{b.title}</b>
                    <div className="book-author">{b.author}</div>
                  </div>
                  <button className="btn btn-outline" onClick={() => handleRemove(b.id)}>Remove</button>
                </div>
              ))}
            </div>
            <p className="muted">{items.length} {items.length === 1 ? "book" : "books"} selected</p>
            <button className="btn btn-primary btn-block" onClick={handleSubmit}>
              Submit reservation
            </button>
          </>
        )}
      </div>
    </>
  );
}
