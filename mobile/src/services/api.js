import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// const API_URL = "http://10.0.2.2:5000/api";
// const API_URL = "http://192.168.1.39:5000/api";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    console.log("API REQUEST:", config.method?.toUpperCase(), config.url);
    console.log("TOKEN EXISTS:", !!token);

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
