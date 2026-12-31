import axios from "axios";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

export const TOKEN_STORAGE_KEY = "hahu_access_token";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 20000,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      (error.code === "ERR_NETWORK"
        ? "Cannot reach the server. Please make sure the backend API is running."
        : error.message || "Something went wrong. Please try again.");

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.code = error.response?.data?.code;
    normalizedError.details = error.response?.data?.details;
    normalizedError.originalError = error;

    if (status === 401 && error.response?.data?.code === "TOKEN_EXPIRED") {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new Event("hahu:session-expired"));
    }

    return Promise.reject(normalizedError);
  }
);

export const apiOrigin = API_BASE_URL.replace(/\/api$/, "");

export function resolveImageUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  return `${apiOrigin}${url.startsWith("/") ? "" : "/"}${url}`;
}

export default apiClient;
