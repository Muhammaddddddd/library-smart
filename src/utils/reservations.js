import { api } from "./auth";

// bookIds: array من ids الكتب اللي في السلة
export async function submitReservation(bookIds) {
  return api("/api/reservations", { method: "POST", auth: true, body: { bookIds } });
}

export async function getMyReservations() {
  return api("/api/reservations/mine", { auth: true });
}

// للـ librarian: status اختياري ("pending" / "approved" / "rejected")
export async function getAllReservations(status = "") {
  const query = status ? `?status=${status}` : "";
  return api(`/api/reservations${query}`, { auth: true });
}

// status: "approved" أو "rejected"
export async function updateReservationStatus(id, status) {
  return api(`/api/reservations/${id}`, { method: "PATCH", auth: true, body: { status } });
}