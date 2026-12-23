const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export interface AuthUser {
  _id: string;
  email: string;
  token: string;
}

export async function loginRequest(email: string, password: string): Promise<AuthUser> {
  const res = await fetch(`${API_BASE_URL}/api/user/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error ?? 'Login failed');
  }

  return data as AuthUser;
}

export async function signupRequest(email: string, password: string): Promise<AuthUser> {
  const res = await fetch(`${API_BASE_URL}/api/user/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error ?? 'Signup failed');
  }

  return data as AuthUser;
}