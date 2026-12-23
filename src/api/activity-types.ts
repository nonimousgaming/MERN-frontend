import type { ActivityType } from '../types/activityType';

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');


export async function getAllActivityTypes(
  signal?: AbortSignal,
): Promise<ActivityType[]> {
  const res = await fetch(`${API_BASE_URL}/api/type`, {
    signal,
  });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error ?? 'Failed to fetch types');
  }

  return data as ActivityType[];
}