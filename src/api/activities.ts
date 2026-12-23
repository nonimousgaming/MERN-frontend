import { buildHeaders } from './authHeaders';
import type { Activity, CreateActivityInput, UpdateActivityInput } from '../types/activity';

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export async function getAllActivities(
  signal?: AbortSignal,
  token?: string
): Promise<Activity[]> {
  const res = await fetch(`${API_BASE_URL}/api/activity`, {
    signal,
    headers: buildHeaders({ token }),
  });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error ?? 'Failed to fetch activities');
  }

  return data as Activity[];
}

export async function getActivityById(
  id: string,
  signal?: AbortSignal,
  token?: string
): Promise<Activity> {
  const res = await fetch(`${API_BASE_URL}/api/activity/${id}`, { 
    signal,
    headers: buildHeaders({ token }),
  });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error ?? 'Failed to fetch activity');
  }

  return data as Activity;
}

export async function createActivity(
  input: CreateActivityInput,
  token?: string
): Promise<Activity> {
  const res = await fetch(`${API_BASE_URL}/api/activity`, {
    method: 'POST',
    headers: buildHeaders({token, isJson: true}),
    body: JSON.stringify(input),
  });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error ?? 'Failed to create activity');
  }

  return data as Activity;
}

export async function deleteActivity(
  id: string,
  token?: string
): Promise<Activity> {
  const res = await fetch(`${API_BASE_URL}/api/activity/${id}`, {
    method: 'DELETE',
    headers: buildHeaders({token, isJson: true}),
  });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error ?? 'Failed to delete activity');
  }

  return data as Activity;
}

export async function updateActivity(
  id: string,
  input: UpdateActivityInput,
  token?: string
): Promise<Activity> {
  const res = await fetch(`/api/activity/${id}`, {
    method: 'PATCH',
    headers: buildHeaders({token, isJson: true}),
    body: JSON.stringify(input),
  });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error ?? 'Failed to update activity');
  }

  return data as Activity;
}