import { buildHeaders } from './authHeaders';
import type { UserProfile } from '../types/user';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? '';

export interface UpdateProfilePayload {
  name?: string;
  age?: number;
  weight?: number;
}

export async function updateUserProfile(
  id: string,
  payload: UpdateProfilePayload,
  token?: string 
): Promise<UserProfile> {
  const res = await fetch(`${API_BASE_URL}/api/user/profile/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: buildHeaders({token, isJson: true}),
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(data?.error || 'Failed to update profile');
  }

  return res.json() as Promise<UserProfile>;
}