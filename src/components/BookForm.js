import { useState } from "react";
import ImageUpload from "./ImageUpload";

// initial = كتاب جاي من الـ API (للتعديل) أو فاضي (للإضافة)
function toForm(book) {
  return {
    title: book?.title || "",
    author: book?.author || "",
    category: book?.category || "",
    isbn: book?.isbn || "",
    description: book?.description || "",
    copies: book?.copiesTotal ?? 1,
    coverImage: book?.coverImage || "",
  };
}

export default function BookForm({ initial, onSubmit, submitLabel, busy = false }) {
  const [form, setForm] = useState(() => toForm(initial));
  const [errors, setErrors] = useState({});

  // عدد النسخ المحجوزة حالياً (بس في وضع التعديل)
  const reserved = initial ? initial.copiesTotal - initial.copiesAvailable : 0;

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate() {
    const err = {};
    const copies = Number(form.copies);
    if (form.title.trim().length < 2) err.title = "Title is required";
    if (form.author.trim().length < 2) err.author = "Author is required";
    if (!form.category.trim()) err.category = "Category is required";
    if (form.copies === "" || !Number.isInteger(copies) || copies < 0)
      err.copies = "Copies must be a whole number, 0 or more";
    else if (copies < reserved)
      err.copies = `${reserved} copies are currently reserved, total can't be less than that`;
    return err;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const err = validate();
    setErrors(err);
    if (Object.keys(err).length > 0) return;

    const copies = Number(form.copies);
    // quantity للإضافة (POST) و copiesTotal للتعديل (PUT) — السيرفر بياخد اللي يخصه
    onSubmit({
      title: form.title.trim(),
      author: form.author.trim(),
      category: form.category.trim(),
      isbn: form.isbn.trim(),
      description: form.description.trim(),
      coverImage: form.coverImage,
      quantity: copies,
      copiesTotal: copies,
    });
  }

  return (
    <form className="panel" onSubmit={handleSubmit} noValidate>
      <label>Title</label>
      <input name="title" value={form.title} onChange={handleChange} />
      {errors.title && <p className="error">{errors.title}</p>}

      <label>Author</label>
      <input name="author" value={form.author} onChange={handleChange} />
      {errors.author && <p className="error">{errors.author}</p>}

      <label>Category</label>
      <input name="category" value={form.category} onChange={handleChange} placeholder="e.g. Computer Science" />
      {errors.category && <p className="error">{errors.category}</p>}

      <label>ISBN (optional)</label>
      <input name="isbn" value={form.isbn} onChange={handleChange} />

      <label>Description</label>
      <textarea name="description" rows="4" value={form.description} onChange={handleChange} />

      <label>Total copies</label>
      <input name="copies" type="number" min="0" value={form.copies} onChange={handleChange} />
      {initial && (
        <p className="muted">
          {reserved} reserved now, {initial.copiesAvailable} available.
        </p>
      )}
      {errors.copies && <p className="error">{errors.copies}</p>}

      <ImageUpload value={form.coverImage} onChange={(coverImage) => setForm({ ...form, coverImage })} />

      <button type="submit" disabled={busy}>
        {busy ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
