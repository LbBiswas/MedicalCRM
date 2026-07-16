import axios from "axios";
import { API_BASE_URL, API_BASE_URLN } from "./config";

// Main API instance
const axiosInstance = axios.create({
  baseURL: API_BASE_URL
});

// Secondary API instance for API_BASE_URLN
const axiosInstanceN = axios.create({
  baseURL: API_BASE_URLN
});

// Request Interceptor (shared)
const requestInterceptor = async (config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};
axiosInstance.interceptors.request.use(requestInterceptor);
axiosInstanceN.interceptors.request.use(requestInterceptor);

// Response Interceptor to Handle 401 (shared)
const responseInterceptor = async (error) => {
  if (error.response?.status === 401) {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    sessionStorage.removeItem('userName');
    sessionStorage.removeItem('userFullName');
    sessionStorage.removeItem('userEmail');
    sessionStorage.removeItem('userId');
  }
  return Promise.reject(error);
};
axiosInstance.interceptors.response.use((response) => response, responseInterceptor);
axiosInstanceN.interceptors.response.use((response) => response, responseInterceptor);

export { axiosInstance, axiosInstanceN };
