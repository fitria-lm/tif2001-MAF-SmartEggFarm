import axios from "axios";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api/v1";
const TOKEN_KEY = "sef_token";
const USER_KEY = "sef_user";

export async function login({ username, password }) {
  const { data } = await axios.post(
    `${BASE_URL}/auth/login`,
    { username, password },
    { timeout: 10000 },
  );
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

// Hanya memeriksa masa berlaku. Keaslian token tetap diperiksa oleh backend.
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