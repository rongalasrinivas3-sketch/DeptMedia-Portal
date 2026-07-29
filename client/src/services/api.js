import axios from 'axios';

// API Base URL - defaults to local express server or Vercel proxy
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://deptmedia-portal-1.onrender.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach Authorization JWT Header
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('dept_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to handle global errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token if unauthorized (except during login attempts)
      if (!error.config.url.includes('/auth/login')) {
        localStorage.removeItem('dept_token');
        localStorage.removeItem('dept_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
