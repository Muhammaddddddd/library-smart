import { api } from "./auth";

// ===== الطالب =====

// items = [{ id, qty }]  (من الـ CartContext) -> السيرفر بيحجز على طول
export async function createReservation(items) {
  return api("/api/reservations", {
    method: "POST",
    auth: true,
    body: { items: items.map((i) => ({ bookId: i.id, qty: i.qty })) },
  });
}

export async function getMyReservations() {
  return api("/api/reservations/mine", { auth: true });
}

export async function cancelMyReservation(id) {
  return api(`/api/reservations/${id}/cancel`, { method: "PATCH", auth: true });
}

// ===== الـ librarian =====

// status اختياري: "reserved" | "returned" | "cancelled"
export async function getReservations(status = "") {
  return api(`/api/reservations${status ? `?status=${status}` : ""}`, { auth: true });
}

// status: "returned" | "cancelled"
export async function updateReservationStatus(id, status) {
  return api(`/api/reservations/${id}`, { method: "PATCH", auth: true, body: { status } });
}
