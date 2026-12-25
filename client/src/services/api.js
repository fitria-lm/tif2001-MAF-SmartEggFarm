import axios from "axios";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api/v1";

const TOKEN_KEY = "sef_token";
const USER_KEY = "sef_user";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// Request interceptor: tempelkan Authorization Bearer otomatis.
export function attachAuthHeader(config) {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}

// Response interceptor: 401 selain /auth/login -> hapus sesi & redirect.
export function handleUnauthorized(error) {
  const status = error?.response?.status;
  const url = error?.config?.url ?? "";
  const isLoginRequest = url.includes("/auth/login");

  if (status === 401 && !isLoginRequest) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    try {
      if (typeof window !== "undefined" && window.location) {
        if (window.location.pathname !== "/login") {
          window.location.assign("/login");
        }
      }
    } catch {
      // test env tidak punya navigasi
    }
  }
  return Promise.reject(error);
}

api.interceptors.request.use(attachAuthHeader);
api.interceptors.response.use((response) => response, handleUnauthorized);

export default api;