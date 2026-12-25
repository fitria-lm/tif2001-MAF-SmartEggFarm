import api from "./api";

const TOKEN_KEY = "sef_token";
const USER_KEY = "sef_user";

export async function login({ username, password }) {
  const { data } = await api.post("/auth/login", { username, password });
  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  return data.user;
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Hanya memeriksa masa berlaku. Keaslian token tetap diperiksa backend.
export function isLoggedIn() {
  const token = getToken();
  if (!token) return false;
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(payload));
    return exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export function pesanErrorLogin(error) {
  if (error.response) {
    return error.response.data?.message ?? "Login gagal";
  }
  return "Tidak dapat terhubung ke server";
}