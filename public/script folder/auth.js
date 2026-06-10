// ─────────────────────────────────────────────────────────────────────────────
// auth.js — Frontend authentication helpers
// Import this in any page that needs login/logout/user info.
// ─────────────────────────────────────────────────────────────────────────────

const API = '/api/auth';

// ── Token storage ─────────────────────────────────────────────────────────────

export function saveToken(token) {
  localStorage.setItem('authToken', token);
}

export function getToken() {
  return localStorage.getItem('authToken');
}

export function removeToken() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('authUser');
}

export function saveUser(user) {
  localStorage.setItem('authUser', JSON.stringify(user));
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem('authUser'));
  } catch {
    return null;
  }
}

export function isLoggedIn() {
  return !!getToken();
}

function headers(withAuth = true) {
  const h = { 'Content-Type': 'application/json' };
  if (withAuth) {
    const token = getToken();
    if (token) h['Authorization'] = `Bearer ${token}`;
  }
  return h;
}

// ── API calls ─────────────────────────────────────────────────────────────────

export async function signup({ name, email, phone, password }) {
  const res = await fetch(`${API}/signup`, {
    method: 'POST',
    headers: headers(false),
    body: JSON.stringify({ name, email, phone, password }),
  });
  const data = await res.json();
  if (data.success) {
    saveToken(data.token);
    saveUser(data.user);
  }
  return data;
}

export async function login({ email, password }) {
  const res = await fetch(`${API}/login`, {
    method: 'POST',
    headers: headers(false),
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (data.success) {
    saveToken(data.token);
    saveUser(data.user);
  }
  return data;
}

export async function logout() {
  try {
    await fetch(`${API}/logout`, { method: 'POST', headers: headers() });
  } catch (_) {}
  removeToken();
}

export async function getMe() {
  const res = await fetch(`${API}/me`, { headers: headers() });
  return res.json();
}

export async function updateProfile({ name, phone }) {
  const res = await fetch(`${API}/profile`, {
    method: 'PUT',
    headers: headers(),
    body: JSON.stringify({ name, phone }),
  });
  const data = await res.json();
  if (data.success) saveUser(data.user);
  return data;
}
