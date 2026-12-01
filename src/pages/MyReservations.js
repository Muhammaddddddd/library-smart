import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getMyReservations, cancelMyReservation } from "../utils/reservations";
import { logout } from "../utils/auth";

const LABELS = {
  reserved: "Reserved",
  returned: "Returned",
  cancelled: "Cancelled",
};

// student view: حجوزاتي
export default function MyReservations() {
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [busyId, setBusyId] = useState("");

  function load() {
    return getMyReservations()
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
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCancel(id) {
    if (!window.confirm("Cancel this reservation?")) return;
    setBusyId(id);
    setMessage(null);
    try {
      await cancelMyReservation(id);
      setMessage({ type: "success", text: "Reservation cancelled." });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      await load();
      setBusyId("");
    }
  }

  return (
    <div className="profile">
      <h1>My reservations</h1>

      {message && <p className={message.type}>{message.text}</p>}

      {loading ? (
        <div className="card"><p>Loading...</p></div>
      ) : list.length === 0 ? (
        <div className="card">
          <p>You have no reservations yet.</p>
          <p><Link to="/books">Browse books</Link></p>
        </div>
      ) : (
        list.map((r) => (
          <div className="card" key={r.id}>
            <p>
              {new Date(r.createdAt).toLocaleString()} -{" "}
              <span className={r.status === "reserved" ? "badge badge-ok" : "badge badge-out"}>
                {LABELS[r.status] || r.status}
              </span>
            </p>
            <ul>
              {r.items.map((i, idx) => (
                <li key={i.book?.id || idx}>
                  {i.book?.title || i.title} x {i.qty}
                  {(i.book?.author || i.author) && ` - ${i.book?.author || i.author}`}
                </li>
              ))}
            </ul>
            {r.status === "reserved" && (
              <button
                type="button"
                style={{ width: "auto", padding: "4px 12px" }}
                disabled={busyId === r.id}
                onClick={() => handleCancel(r.id)}
              >
                {busyId === r.id ? "Cancelling..." : "Cancel reservation"}
              </button>
            )}
          </div>
        ))
      )}
    </div>
  );
}
