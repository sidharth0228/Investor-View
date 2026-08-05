import axios from 'axios';

/**
 * Resolves the backend API base URL from environment variables.
 * Checks VITE_API_URL and VITE_API_BASE_URL, stripping trailing slashes and ensuring /api/v1 prefix is appended.
 */
export const getApiBaseUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL;
  let rawUrl = envUrl && envUrl.trim() ? envUrl.trim() : 'http://localhost:8000/api/v1';

  // Strip trailing slashes
  rawUrl = rawUrl.replace(/\/+$/, '');

  // Ensure /api/v1 prefix is present
  if (!rawUrl.endsWith('/api/v1') && !rawUrl.includes('/api/v1')) {
    rawUrl = `${rawUrl}/api/v1`;
  }

  return rawUrl;
};

const resolvedBaseUrl = getApiBaseUrl();
console.log(`[API Client] Initialized with Base URL: "${resolvedBaseUrl}"`);

// Central Axios instance connected to FastAPI backend
export const apiClient = axios.create({
  baseURL: resolvedBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request Interceptor: Attach Bearer token and log outgoing request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('investor_view_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  const fullUrl = `${config.baseURL || ''}${config.url || ''}`;
  console.log(`[API Outgoing Request] ${config.method?.toUpperCase()} ${fullUrl}`, {
    headers: config.headers,
    data: config.data,
  });
  
  return config;
});

// Response Interceptor: Log status/response and handle errors
apiClient.interceptors.response.use(
  (response) => {
    console.log(`[API Response Success] ${response.status} ${response.config.url}`, response.data);
    return response;
  },
  (error) => {
    if (error.response) {
      console.error(`[API Response Error] Status ${error.response.status} from ${error.config?.url}:`, error.response.data);
      if (error.response.status === 401) {
        localStorage.removeItem('investor_view_token');
      }
    } else if (error.request) {
      console.error('[API Network Error] No response received from server. Request details:', {
        url: error.config?.url,
        baseURL: error.config?.baseURL,
        method: error.config?.method,
      });
    } else {
      console.error('[API Setup Error]', error.message);
    }
    return Promise.reject(error);
  }
);
