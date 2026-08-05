import axios from 'axios';

// Central Axios instance connected to FastAPI backend
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request Interceptor: Automatically attach Bearer token if present in localStorage
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('investor_view_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token on 401 Unauthorized
      localStorage.removeItem('investor_view_token');
    }
    console.warn('API Client Request Failed:', error?.message);
    return Promise.reject(error);
  }
);
