import axios from 'axios';

// Central Axios instance connected to FastAPI backend
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.warn('API Client Request Failed, fallback will handle gracefully:', error?.message);
    return Promise.reject(error);
  }
);
