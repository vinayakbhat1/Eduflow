export const API_URL = import.meta.env.VITE_API_URL || '';

const TOKEN_KEY = 'eduflow_token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

// One fetch wrapper: adds the JWT, parses JSON, throws Error(message) on failure.
export async function api(path, { method = 'GET', body } = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}/api${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // An expired/invalid token on a protected call logs the user out. Login failures stay on the form.
    if (res.status === 401 && token) onUnauthorized();
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}
