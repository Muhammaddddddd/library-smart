const USER_KEY = "user";
const TOKEN_KEY = "token";

export const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

// بيحدّث نسخة اليوزر المحفوظة في المتصفح (من غير باسورد)
export function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// بعد اللوجين: نحفظ التوكن واليوزر
export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  saveUser(user);
  window.dispatchEvent(new Event("auth-changed")); // السلة بتتبدل حسب اليوزر
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem("loggedIn"); // مفتاح قديم
  window.dispatchEvent(new Event("auth-changed"));
}

export function isLoggedIn() {
  return !!getToken() && getUser() !== null;
}

// دالة موحّدة لاستدعاء الـ API
export async function api(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth && getToken()) headers.Authorization = `Bearer ${getToken()}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Make sure it is running.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || "Something went wrong");
    err.status = res.status;
    throw err;
  }
  return data;
}