import axios from 'axios';
import { getToken, getBrandId, clearSession } from '../store/auth';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' }
});

// ─── Request interceptor — inject auth headers on every request ───────────────
api.interceptors.request.use((config) => {
  const token    = getToken();
  const brand_id = getBrandId();
  if (token)    config.headers['Authorization'] = `Bearer ${token}`;
  if (brand_id) config.headers['x-brand-id']   = brand_id;
  return config;
});

// ─── Response interceptor — 401 clears session + redirects to /login ─────────
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      clearSession();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const login = (email, password) =>
  api.post('/api/auth/login', { email, password }).then(r => r.data);

// ─── Engines ──────────────────────────────────────────────────────────────────
export const listEngines = () =>
  api.get('/api/engines').then(r => r.data);

export const runEngine = (slug, brand_id, input = {}, options = {}) =>
  api.post(`/api/engines/${slug}/run`, { brand_id, input, options }).then(r => r.data);

export const getJobStatus = (slug, job_id, brand_id) =>
  api.get(`/api/engines/${slug}/status/${job_id}`, { params: { brand_id } }).then(r => r.data);

// ─── Commands ─────────────────────────────────────────────────────────────────
export const sendCommand = (command, args = {}) => {
  const brand_id = getBrandId();
  return api.post('/api/command', { brand_id, command, args }).then(r => r.data);
};

// ─── Jobs (from DB via status command) ────────────────────────────────────────
export const getStatus = () => sendCommand('/status', {});

export default api;
