import { useState } from "react";

const MAX_SIZE = 1024 * 1024; // 1MB

// رفع صورة + معاينة + عرض. الصورة بتتحوّل لنص (base64) وبتتحفظ مع الكتاب.
// في الأسبوع الثالث هنرفعها للسيرفر بـ multer بدل كده.
export default function ImageUpload({ value, onChange }) {
  const [error, setError] = useState("");

  function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("Image must be smaller than 1 MB");
      return;
    }
    setError("");
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result);
    reader.readAsDataURL(file);
  }

  return (
    <div className="image-upload">
      <label>Book cover</label>
      {value && <img className="image-preview" src={value} alt="Cover preview" />}
      <input type="file" accept="image/*" onChange={handleFile} />
      {value && (
        <button type="button" className="btn btn-outline" onClick={() => onChange("")}>
          Remove image
        </button>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  );
}
