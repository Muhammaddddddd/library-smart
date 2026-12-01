import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getReservations, updateReservationStatus } from "../utils/reservations";
import { logout } from "../utils/auth";

const LABELS = { reserved: "Reserved", returned: "Returned", cancelled: "Cancelled" };

const smallBtn = { width: "auto", marginTop: 0, padding: "6px 14px" };

function Avatar({ user }) {
  const size = 56;
  const base = { width: size, height: size, borderRadius: "50%", flexShrink: 0 };
  if (user?.photoUrl)
    return <img src={user.photoUrl} alt="" style={{ ...base, objectFit: "cover" }} />;
  return (
    <div
      style={{
        ...base,
        background: "#5d4037",
        color: "#fff",
        fontSize: 24,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {user?.fullName?.charAt(0).toUpperCase() || "?"}
    </div>
  );
}

function BookRow({ item }) {
  const book = item.book; // ممكن يبقى null لو الكتاب اتمسح
  const title = book?.title || item.title;
  const author = book?.author || item.author;
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "center", margin: "10px 0" }}>
      {book?.coverImage ? (
        <img
          src={book.coverImage}
          alt=""
          style={{ width: 44, height: 62, objectFit: "cover", borderRadius: 4, flexShrink: 0 }}
        />
      ) : (
        <div
          style={{
            width: 44,
            height: 62,
            borderRadius: 4,
            background: "#d7ccc8",
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {title?.charAt(0)}
        </div>
      )}
      <div>
        <strong>{title}</strong> x {item.qty}
        <br />
        <span>{author}</span>
        {book ? (
          <>
            <br />
            <small>
              {book.category}
              {book.isbn ? ` · ISBN ${book.isbn}` : ""} · {book.copiesAvailable} of {book.copiesTotal} on the shelf now
            </small>
          </>
        ) : (
          <>
            <br />
            <small>This book was deleted from the catalog</small>
          </>
        )}
      </div>
    </div>
  );
}

// Librarian view: كل الحجوزات ببيانات الطالب والكتاب
export default function Reservations() {
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [status, setStatus] = useState("reserved");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [busyId, setBusyId] = useState("");

  function load(s = status) {
    return getReservations(s)
      .then((data) => setList(Array.isArray(data) ? data : []))
      .catch((err) => {
        if (err.status === 401) {
          logout();
          navigate("/login");
          return;
        }
        setMessage({ type: "error", text: err.message });
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    setLoading(true);
    load(status);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function handleChange(r, newStatus) {
    const text =
      newStatus === "returned"
        ? "Mark this reservation as returned? The copies go back to the shelf."
        : "Cancel this reservation? The copies go back to the shelf.";
    if (!window.confirm(text)) return;
    setBusyId(r.id);
    setMessage(null);
    try {
      await updateReservationStatus(r.id, newStatus);
      setMessage({ type: "success", text: newStatus === "returned" ? "Marked as returned." : "Reservation cancelled." });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      await load();
      setBusyId("");
    }
  }

  return (
    <div className="profile">
      <h1>Reservations</h1>

      <div className="card search-bar">
        <div className="search-field">
          <label htmlFor="status">Show</label>
          <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="reserved">Active (reserved)</option>
            <option value="returned">Returned</option>
            <option value="cancelled">Cancelled</option>
            <option value="">All</option>
          </select>
        </div>
      </div>

      {message && <p className={message.type}>{message.text}</p>}

      {loading ? (
        <div className="card"><p>Loading...</p></div>
      ) : list.length === 0 ? (
        <div className="card"><p>No reservations in this list.</p></div>
      ) : (
        list.map((r) => (
          <div className="card" key={r.id}>
            <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
              <Avatar user={r.user} />
              <div>
                <h3 style={{ margin: 0 }}>{r.user?.fullName || "Deleted account"}</h3>
                {r.user && (
                  <small>
                    ID {r.user.studentId} · {r.user.email}
                    {r.user.phone ? ` · ${r.user.phone}` : ""}
                    {r.user.faculty ? ` · ${r.user.faculty}` : ""}
                    {r.user.libraryCard ? ` · Card ${r.user.libraryCard}` : ""}
                  </small>
                )}
              </div>
            </div>

            <p>
              {new Date(r.createdAt).toLocaleString()} -{" "}
              <span className={r.status === "reserved" ? "badge badge-ok" : "badge badge-out"}>
                {LABELS[r.status] || r.status}
              </span>
            </p>

            {r.items.map((i, idx) => (
              <BookRow key={i.book?.id || idx} item={i} />
            ))}

            {r.status === "reserved" && (
              <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                <button
                  type="button"
                  style={smallBtn}
                  disabled={busyId === r.id}
                  onClick={() => handleChange(r, "returned")}
                >
                  Mark as returned
                </button>
                <button
                  type="button"
                  style={{ ...smallBtn, background: "#8b1a1a" }}
                  disabled={busyId === r.id}
                  onClick={() => handleChange(r, "cancelled")}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
