import { useCallback, useEffect, useState } from 'react';
import {
  createActivity as createActivityRequest,
  deleteActivity as deleteActivityRequest,
  getAllActivities,
} from '../api/activities';
import type { Activity, CreateActivityInput } from '../types/activity';

export function useActivities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchActivities = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);

    try {
      const data = await getAllActivities(signal);
      setActivities(data);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchActivities(controller.signal);
    return () => controller.abort();
  }, [fetchActivities]);

  const addActivity = useCallback(async (input: CreateActivityInput): Promise<boolean> => {
    setCreating(true);
    setError(null);

    try {
      const created = await createActivityRequest(input);
      setActivities((prev) => [created, ...prev]);
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create activity');
      return false;
    } finally {
      setCreating(false);
    }
  }, []);

  const removeActivity = useCallback(async (id: string) => {
    setDeletingId(id);
    setError(null);

    try {
      await deleteActivityRequest(id);
      setActivities((prev) => prev.filter((item) => item._id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete activity');
    } finally {
      setDeletingId((current) => (current === id ? null : current));
    }
  }, []);

  const refetch = useCallback(() => fetchActivities(), [fetchActivities]);

  return {
    activities,
    loading,
    error,
    creating,
    deletingId,
    addActivity,
    removeActivity,
    refetch,
  };
}