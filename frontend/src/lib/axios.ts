// src/lib/axios.ts
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000",
  withCredentials: true,
  timeout: 10000,
});

// Interceptor otomatis menambahkan token saat request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  console.log("🔐 [AXIOS] Token being attached:", token);
  console.log("🔐 [AXIOS] Request URL:", config.url);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log("🔐 [AXIOS] Authorization header set");
  } else {
    console.log("🔐 [AXIOS] No token found");
  }

  // DEBUG: Log setiap request
  console.log(`🚀 ${config.method?.toUpperCase()} ${config.url}`, {
    data: config.data,
    headers: config.headers,
  });

  return config;
});

// ✅ Tambahkan response interceptor untuk handle error
api.interceptors.response.use(
  (response) => {
    // DEBUG: Log successful responses
    console.log(`✅ ${response.status} ${response.config.url}`, response.data);
    return response;
  },
  (error) => {
    // DEBUG: Log detailed error
    console.error("❌ Axios Error:", {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message,
    });

    if (error.response?.status === 401) {
      // Token expired atau invalid
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
