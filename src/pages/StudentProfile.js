import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { getUser, saveUser, isLoggedIn, logout, api } from "../utils/auth";
import { ROLES, FACULTIES } from "../constants";


export default function StudentProfile() {
  const navigate = useNavigate();
  const user = getUser();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName || "",
    phone: user?.phone || "",
    faculty: user?.faculty || "",
    interests: user?.interests || "",
  });
  const [errors, setErrors] = useState({});
  const [photo, setPhoto] = useState(undefined); // undefined = من غير تغيير، "" = اتشالت، غير كده = data URL جديد

  if (!isLoggedIn() || !user || user.role !== ROLES.STUDENT) {
    return <Navigate to="/login" replace />;
  }
  function handlePhotoChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      setErrors((prev) => ({ ...prev, photo: "Please choose a PNG, JPEG or WEBP image" }));
      return;
    }
    if (file.size > 1024 * 1024) {
      setErrors((prev) => ({ ...prev, photo: "Image must be under 1MB" }));
      return;
    }
    setErrors((prev) => ({ ...prev, photo: undefined }));
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result); // data URL، بيتبعت للسيرفر مع Save
    reader.readAsDataURL(file);
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate() {
    const err = {};
    if (form.fullName.trim().length < 3)
      err.fullName = "Full name must be at least 3 characters";
    if (form.phone && !/^\d{10,15}$/.test(form.phone))
      err.phone = "Phone must be 10 to 15 digits";
    if (!form.faculty) err.faculty = "Please choose your faculty";
    return err;
  }

  async function handleSave() {
  const err = validate();
  setErrors(err);
  if (Object.keys(err).length > 0) return;

  try {
    const { user: updated } = await api("/api/auth/profile", {
      method: "PUT",
      auth: true,
      body: {
        ...(photo !== undefined && { photoUrl: photo }),
        fullName: form.fullName.trim(),
        phone: form.phone,
        faculty: form.faculty,
        interests: form.interests.trim(),
      },
    });
    saveUser(updated);
    setPhoto(undefined);
    setEditing(false);
  } catch (e) {
    if (e.status === 401) {
      logout();
      navigate("/login");
      return;
    }
    setErrors({ form: e.message });
  }
}

  function handleCancel() {
    setForm({
      fullName: user.fullName,
      phone: user.phone || "",
      faculty: user.faculty,
      interests: user.interests || "",
    });
    setErrors({});
    setPhoto(undefined);
    setEditing(false);
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }
  const photoSrc = photo !== undefined ? photo : user?.photoUrl;

  return (
   <div className="page bg-page bg-student">
    <div className="card profile-card">
        <h2>Student Profile</h2>
        <p className="subtitle">Smart Library student account</p>
        <div style={{ textAlign: "center", marginBottom: 16 }}>
  <div
    style={{
      width: 110,
      height: 110,
      borderRadius: "50%",
      overflow: "hidden",
      background: "#5d4037",
      color: "#fff",
      fontSize: 44,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      margin: "0 auto 10px",
    }}
  >
    {photoSrc ? (
      <img
        src={photoSrc}
        alt="Profile"
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    ) : (
      <span>{user.fullName?.charAt(0).toUpperCase()}</span>
    )}
  </div>

  {editing && (
    <>
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handlePhotoChange}
      />
      {errors.photo && <p className="error">{errors.photo}</p>}
      {photoSrc && (
        <button type="button" onClick={() => setPhoto("")}>Remove photo</button>
      )}
    </>
  )}
</div>

        <label>Full name</label>
        {editing ? (
          <>
            <input name="fullName" value={form.fullName} onChange={handleChange} />
            {errors.fullName && <p className="error">{errors.fullName}</p>}
          </>
        ) : (
          <p>{user.fullName}</p>
        )}

        <label>Student ID</label>
        <p>{user.studentId}</p>

        <label>Email</label>
        <p>{user.email}</p>

        <label>Faculty</label>
        {editing ? (
          <>
            <select name="faculty" value={form.faculty} onChange={handleChange}>
              <option value="">Select faculty</option>
              {FACULTIES.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
            {errors.faculty && <p className="error">{errors.faculty}</p>}
          </>
        ) : (
          <p>{user.faculty}</p>
        )}

        <label>Phone</label>
        {editing ? (
          <>
            <input name="phone" value={form.phone} onChange={handleChange} placeholder="e.g. 01012345678" />
            {errors.phone && <p className="error">{errors.phone}</p>}
          </>
        ) : (
          <p>{user.phone || "Not added yet"}</p>
        )}

        <label>Interests</label>
        {editing ? (
          <textarea
            name="interests"
            value={form.interests}
            onChange={handleChange}
            placeholder="e.g. Programming, History, Novels"
          />
        ) : (
          <p>{user.interests || "Not added yet"}</p>
        )}
        {errors.form && <p className="error">{errors.form}</p>}
        <label>Library card</label>
        <p>{user.libraryCard}</p>

        {editing ? (
          <>
            <button onClick={handleSave}>Save</button>{" "}
            <button onClick={handleCancel}>Cancel</button>
          </>
        ) : (
          <button onClick={() => setEditing(true)}>Edit profile</button>
        )}

        <p className="link">
          <a href="/login" onClick={(e) => { e.preventDefault(); handleLogout(); }}>
            Log out
          </a>
        </p>
      </div>
   </div>
  );
}