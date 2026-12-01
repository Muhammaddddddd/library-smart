import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { getUser, saveUser, isLoggedIn, logout, api } from "../utils/auth";
import { ROLES, LIBRARY_DEPARTMENTS } from "../constants";


export default function LibrarianProfile() {
  const navigate = useNavigate();
  const user = getUser();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName || "",
    phone: user?.phone || "",
    department: user?.department || "",
  });
  const [errors, setErrors] = useState({});
  const [photoFile, setPhotoFile] = useState(null);
const [preview, setPreview] = useState(null);

  if (!isLoggedIn() || !user || user.role !== ROLES.LIBRARIAN) {
    return <Navigate to="/login" replace />;
  }
  function handlePhotoChange(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    setErrors((prev) => ({ ...prev, photo: "Image must be under 2MB" }));
    return;
  }
  setErrors((prev) => ({ ...prev, photo: undefined }));
  setPhotoFile(file);
  setPreview(URL.createObjectURL(file));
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
    if (!form.department) err.department = "Please choose your department";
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
        fullName: form.fullName.trim(),
        phone: form.phone,
        department: form.department,
      },
    });
    saveUser(updated);
    if (photoFile) {
  const fd = new FormData();
  fd.append("avatar", photoFile);
  // TODO (leader): await api("/api/auth/avatar", { method: "POST", auth: true, body: fd });
}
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
      department: user.department,
    });
    setErrors({});
    setPhotoFile(null);
setPreview(null);
    setEditing(false);
   

  }
  

  function handleLogout() {
    logout();
    navigate("/login");
  }
  const photoSrc = preview || user?.photoUrl;

  return (
    <div className="page bg-page bg-librarian">
      <div className="card">
        <h2>Librarian Profile</h2>
        <p className="subtitle">Library staff account</p>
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

        <label>Staff ID</label>
        <p>{user.studentId}</p>

        <label>Email</label>
        <p>{user.email}</p>

        <label>Library department</label>
        {editing ? (
          <>
            <select name="department" value={form.department} onChange={handleChange}>
              <option value="">Select department</option>
              {LIBRARY_DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            {errors.department && <p className="error">{errors.department}</p>}
          </>
        ) : (
          <p>{user.department}</p>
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
