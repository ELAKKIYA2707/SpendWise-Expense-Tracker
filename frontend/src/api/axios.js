import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json"
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("spendwise_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("spendwise_token");
      localStorage.removeItem("spendwise_user");

      if (!window.location.pathname.endsWith("/login") && !window.location.pathname.endsWith("/register")) {
        window.location.href = `${import.meta.env.BASE_URL}login`;
      }
    }

    return Promise.reject(error);
  }
);

export default api;

