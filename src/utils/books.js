import { api } from "./auth";

// كل الدوال async زي ما كانت، فالصفحات اللي بتستخدمها (Books, Home, BookDetails) مش هتتغير

export async function getBooks() {
  return api("/api/books", { auth: true });
}

export async function getBook(id) {
  return api(`/api/books/${id}`, { auth: true });
}

// data: { title, author, category, isbn, description, coverImage, quantity }
export async function createBook(data) {
  return api("/api/books", { method: "POST", auth: true, body: data });
}

// data: أي حقول عايز تغيرها، وللعدد استخدم copiesTotal
export async function updateBook(id, data) {
  return api(`/api/books/${id}`, { method: "PUT", auth: true, body: data });
}

export async function deleteBook(id) {
  return api(`/api/books/${id}`, { method: "DELETE", auth: true });
}