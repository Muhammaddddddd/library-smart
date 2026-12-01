import { useEffect, useState } from "react";
import { getReservations } from "../utils/reservations";

// Librarian view: reservation requests sent by students
export default function Requests() {
  const [list, setList] = useState([]);

  useEffect(() => {
    getReservations().then(setList);
  }, []);

  return (
    <div className="profile">
      <h1>Reservation requests</h1>

      {list.length === 0 ? (
        <div className="card">
          <p>No requests yet. When a student sends a cart, it will appear here.</p>
        </div>
      ) : (
        list.map((r) => (
          <div className="card" key={r.id}>
            <h3>
              {r.studentName} ({r.studentId})
            </h3>
            <p>
              {new Date(r.createdAt).toLocaleString()} - status: {r.status}
            </p>
            <ul>
              {r.items.map((i) => (
                <li key={i.bookId}>
                  {i.title} x {i.qty}
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </div>
  );
}