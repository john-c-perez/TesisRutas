import axios from "axios";

const api = axios.create({
  //baseURL: "http://127.0.0.1:8000", // local //
  baseURL: import.meta.env.VITE_API_URL, //prod
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor de request (JWT)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de response (errores auth)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // opcional: redirigir al login
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export default api;
