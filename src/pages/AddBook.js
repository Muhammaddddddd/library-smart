import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BookForm from "../components/BookForm";
import { createBook } from "../utils/books";
import { logout } from "../utils/auth";

// إضافة كتاب جديد (librarian بس — محمي في App.js)
export default function AddBook() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(data) {
    setBusy(true);
    setError("");
    try {
      await createBook(data);
      navigate("/books");
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/login");
        return;
      }
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="profile">
      <p><Link to="/books">← Back to Books</Link></p>
      <h1>Add a book</h1>
      {error && <p className="error">{error}</p>}
      <BookForm onSubmit={handleSubmit} submitLabel="Add book" busy={busy} />
    </div>
  );
}
