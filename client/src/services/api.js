import axios from 'axios';

const normalizeApiBaseUrl = (raw) => {
  if (!raw) return '/api';
  const trimmed = String(raw).trim().replace(/\/+$/, '');
  if (!trimmed) return '/api';
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
};

const isLocalBrowser =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
const API_BASE_URL = isLocalBrowser
  ? '/api'
  : normalizeApiBaseUrl(import.meta.env.VITE_API_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // Allow enough time for sleeping free-tier Render backend instances to wake up
  timeout: 45000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('atelier09_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';
    return Promise.reject({
      message,
      status: error.response?.status,
      code: error.response?.data?.code,
      data: error.response?.data,
    });
  }
);

export const resolveMediaUrl = (url) => {
  if (!url) return '/images/editorial/studio-rack.jpg';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/images/')) {
    return url;
  }
  if (url.startsWith('/uploads/')) {
    const apiOrigin = API_BASE_URL.startsWith('http')
      ? new URL(API_BASE_URL).origin
      : '';
    return `${apiOrigin}${url}`;
  }
  return url;
};

export const resolveWebSocketUrl = (token) => {
  if (typeof window === 'undefined') return null;

  let wsBase;
  if (!isLocalBrowser && import.meta.env.VITE_API_URL) {
    const apiOrigin = new URL(import.meta.env.VITE_API_URL).origin;
    wsBase = `${apiOrigin.replace(/^http/i, 'ws')}/ws`;
  } else {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    wsBase = `${proto}//${window.location.host}/ws`;
  }

  return token ? `${wsBase}?token=${encodeURIComponent(token)}` : wsBase;
};

export default api;
