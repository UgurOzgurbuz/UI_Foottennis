import axios from "axios";
import { Platform } from "react-native";

// Replace with your actual local IP
const BASE_URL = Platform.select({
  ios: "http://192.168.1.80:8000",
  android: "http://10.0.2.2:8000",
  default: "http://192.168.1.80:8000", // your PC IP
});

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 8000,
});

// === Universal request interceptor ===
// Automatically append trailing slashes & log requests
api.interceptors.request.use((config) => {
  // Ensure trailing slash
  if (config.url && !config.url.endsWith("/")) {
    config.url = `${config.url}/`;
  }

  // Log outgoing requests (optional, for debugging)
  console.log(
    `[API] ${config.method?.toUpperCase()} → ${config.baseURL}${config.url}`
  );
  return config;
});

// === Universal response interceptor ===
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.warn(
        `[API ERROR] ${error.response.status}: ${error.response.statusText}`
      );
    } else {
      console.warn(`[API ERROR] ${error.message}`);
    }
    return Promise.reject(error);
  }
);

export default api;
