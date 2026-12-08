import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

let unauthorizedCallback = null;

export const registerUnauthorizedHandler = (callback) => {
  unauthorizedCallback = callback;
};

// Attach Bearer JWT token on every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('swiftparcel_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle HTTP 401 globally by logging out and redirecting to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('swiftparcel_token');
      localStorage.removeItem('swiftparcel_customer');
      if (typeof unauthorizedCallback === 'function') {
        unauthorizedCallback();
      }
    }

    return Promise.reject(error);
  }
);

export const extractErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message === 'Network Error') {
    return 'Unable to connect to the server. Please verify the backend is running.';
  }
  return error?.message || fallback;
};

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (payload) => api.post('/auth/register', payload),
};

export const hubsApi = {
  getAll: () => api.get('/hubs'),
  updateStatus: (hubId, isOperational) => api.patch(`/hubs/${hubId}`, { isOperational }),
};

export const parcelsApi = {
  book: (payload) => api.post('/parcels', payload),
  getMy: () => api.get('/parcels/my'),
  getAll: () => api.get('/parcels'),
  cancel: (parcelId) => api.patch(`/parcels/${parcelId}/cancel`),
  updateStatus: (parcelId, status) => api.patch(`/parcels/${parcelId}/status`, { status }),
};

export default api;
