import { useState } from "react";
import { deleteBook } from "../utils/books";

// حذف آمن: بيسأل الأول، والسيرفر بيرفض لو فيه حجوزات شغالة على الكتاب
export default function DeleteBookButton({ book, onDeleted, onError }) {
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    if (!window.confirm(`Delete "${book.title}"? This cannot be undone.`)) return;
    setBusy(true);
    try {
      await deleteBook(book.id);
      onDeleted?.(book.id);
    } catch (err) {
      onError?.(err.message || "Could not delete the book");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      className="btn"
      style={{ background: "#8b1a1a" }}
      disabled={busy}
      onClick={handleClick}
    >
      {busy ? "Deleting..." : "Delete"}
    </button>
  );
}
