import axios from 'axios';

// Create axios instance with base URL
// 30s timeout accommodates Render free-tier cold starts gracefully
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  // Include cookies automatically with every request (HttpOnly auth & CSRF cookies)
  withCredentials: true,
});

// Cached Double-Submit CSRF token (in-memory only, never localStorage)
let csrfTokenPromise = null;
let cachedCsrfToken = null;

const MUTATING_METHODS = new Set(['post', 'put', 'patch', 'delete']);
const AUTH_SESSION_PATHS = ['/auth/login', '/auth/register', '/auth/logout'];

const fetchCsrfToken = async (forceRefresh = false) => {
  if (!forceRefresh && cachedCsrfToken) {
    return cachedCsrfToken;
  }

  if (!csrfTokenPromise || forceRefresh) {
    csrfTokenPromise = api
      .get('/auth/csrf-token')
      .then((res) => {
        cachedCsrfToken = res.data?.csrfToken || null;
        return cachedCsrfToken;
      })
      .finally(() => {
        csrfTokenPromise = null;
      });
  }

  return csrfTokenPromise;
};

// Request interceptor: automatically attach x-csrf-token on state-changing requests
api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  if (MUTATING_METHODS.has(method)) {
    const token = await fetchCsrfToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers['x-csrf-token'] = token;
    }
  }
  return config;
});

// Response interceptor: refresh CSRF token automatically on auth transitions or 403 mismatch
api.interceptors.response.use(
  (response) => {
    const url = response.config?.url || '';
    if (AUTH_SESSION_PATHS.some((path) => url.includes(path))) {
      // Session cookie changed (login/register/logout), so refresh CSRF token on next write
      cachedCsrfToken = null;
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const isCsrfError =
      error.response?.status === 403 && error.response?.data?.code === 'EBADCSRFTOKEN';

    if (isCsrfError && originalRequest && !originalRequest._csrfRetried) {
      originalRequest._csrfRetried = true;
      cachedCsrfToken = null;
      const freshToken = await fetchCsrfToken(true);
      if (freshToken) {
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers['x-csrf-token'] = freshToken;
        return api(originalRequest);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
