import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json"
  }
});

/**
 * Initialize Laravel Sanctum CSRF protection.
 * Call this before login and other unauthenticated
 * requests that require CSRF protection.
 */
export async function initializeCsrf() {
  await api.get("/sanctum/csrf-cookie");
}

export default api;
