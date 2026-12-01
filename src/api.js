import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://172.20.10.2:5000/api",
});

export default api;