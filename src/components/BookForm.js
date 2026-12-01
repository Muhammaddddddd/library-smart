import { useState } from "react";
import ImageUpload from "./ImageUpload";

const EMPTY = { title: "", author: "", category: "", description: "", copies: 1, image: "" };

// فورم واحد بيتستخدم في إضافة كتاب وتعديل كتاب
export default function BookForm({ initial, onSubmit, submitLabel }) {
  const [form, setForm] = useState({ ...EMPTY, ...initial });
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate() {
    const err = {};
    if (form.title.trim().length < 2) err.title = "Title is required";
    if (form.author.trim().length < 2) err.author = "Author is required";
    if (!form.category.trim()) err.category = "Category is required";
    if (form.copies === "" || !Number.isInteger(Number(form.copies)) || Number(form.copies) < 0)
      err.copies = "Copies must be a whole number, 0 or more";
    return err;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const err = validate();
    setErrors(err);
    if (Object.keys(err).length > 0) return;
    onSubmit({
      ...form,
      title: form.title.trim(),
      author: form.author.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      copies: Number(form.copies),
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

      <label>Description</label>
      <textarea name="description" rows="4" value={form.description} onChange={handleChange} />

      <label>Available copies</label>
      <input name="copies" type="number" min="0" value={form.copies} onChange={handleChange} />
      {errors.copies && <p className="error">{errors.copies}</p>}

      <ImageUpload value={form.image} onChange={(image) => setForm({ ...form, image })} />

      <button type="submit" className="btn btn-primary btn-block">{submitLabel}</button>
    </form>
  );
}
