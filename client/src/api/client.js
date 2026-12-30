const TOKEN_KEY = 'mmazone_auth_token';
const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/+$/, '');

export function mediaUrl(url) {
  if (!url) return '';
  return url.startsWith('/uploads/') ? `${API_BASE}${url}` : url;
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
    body: isFormData ? options.body : options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.error || `Request failed with status ${response.status}`,
      response.status,
      payload?.details
    );
  }

  // A static host (Vercel/GitHub Pages) answers unknown /api paths with the SPA shell:
  // HTTP 200 plus text/html. Treat that as a failure so every caller's existing
  // catch-based fallback runs instead of silently receiving a page of HTML.
  const expectsBinary = isFormData || (options.responseType === 'blob');
  if (!expectsBinary && !contentType.includes('application/json')) {
    throw new ApiError('API returned a non-JSON response', response.status, {
      contentType,
      hint: 'The API is unreachable on this host; falling back to local data.',
    });
  }

  return payload;
}
