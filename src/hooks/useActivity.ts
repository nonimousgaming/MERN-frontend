import { useCallback, useEffect, useState } from 'react';
import { 
  getActivityById, 
  updateActivity as updateActivityRequest,
  deleteActivity as deleteActivityRequest
} from '../api/activities';
import type { Activity, UpdateActivityInput } from '../types/activity';

export function useActivity(id: string | undefined) {
  const [activity, setActivity] = useState<Activity | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setActivity(null);
      setError('Missing activity ID');
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    getActivityById(id, controller.signal)
      .then((data) => {
        setActivity(data);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Something went wrong');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  const updateActivity = useCallback(
    async (input: UpdateActivityInput): Promise<boolean> => {
      if (!id) return false;

      setUpdating(true);
      setError(null);

      try {
        const updated = await updateActivityRequest(id, input);
        setActivity(updated);
        return true;
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to update activity');
        return false;
      } finally {
        setUpdating(false);
      }
    },
    [id]
  );

  const deleteActivity = useCallback(async (id: string) => {
      setDeletingId(id);
      setError(null);
  
      try {
        await deleteActivityRequest(id);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to delete activity');
      } finally {
        setDeletingId((current) => (current === id ? null : current));
      }
    }, []);

  return { activity, loading, updating, error, updateActivity, deleteActivity };
}