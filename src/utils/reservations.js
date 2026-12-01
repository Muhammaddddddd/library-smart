// Data layer for reservation requests (student -> librarian).
// Right now it uses localStorage. Every function is async on purpose:
// when the backend endpoints are ready, only the bodies change to api(...),
// the pages that call these functions stay the same.

const RESERVATIONS_KEY = "sl_reservations";

function readReservations() {
  try {
    return JSON.parse(localStorage.getItem(RESERVATIONS_KEY)) || [];
  } catch {
    return [];
  }
}

// student sends a request. items = [{ id, title, author, qty }]
export async function createReservation(student, items) {
  const reservation = {
    id: "r" + Date.now(),
    studentId: student.studentId,
    studentName: student.fullName,
    studentEmail: student.email,
    items: items.map((i) => ({
      bookId: i.id,
      title: i.title,
      author: i.author,
      qty: i.qty,
    })),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(
    RESERVATIONS_KEY,
    JSON.stringify([reservation, ...readReservations()])
  );
  return reservation;
}

// librarian reads all requests (newest first)
export async function getReservations() {
  return readReservations();
}