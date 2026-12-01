import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import BookForm from "../components/BookForm";
import { getBook, updateBook } from "../utils/books";
import { logout } from "../utils/auth";

// تعديل كتاب موجود (librarian بس — محمي في App.js)
export default function EditBook() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(undefined); // undefined = بيحمّل، null = مش موجود
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getBook(id)
      .then(setBook)
      .catch(() => setBook(null));
  }, [id]);

  async function handleSubmit(data) {
    setBusy(true);
    setError("");
    try {
      await updateBook(id, data);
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

  if (book === undefined) {
    return <div className="profile"><div className="card"><p>Loading...</p></div></div>;
  }

  if (book === null) {
    return (
      <div className="profile">
        <div className="card">
          <p>Book not found.</p>
          <Link to="/books">Back to Books</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="profile">
      <p><Link to="/books">← Back to Books</Link></p>
      <h1>Edit book</h1>
      {error && <p className="error">{error}</p>}
      <BookForm initial={book} onSubmit={handleSubmit} submitLabel="Save changes" busy={busy} />
    </div>
  );
}
