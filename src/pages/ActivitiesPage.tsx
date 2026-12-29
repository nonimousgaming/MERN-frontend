import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CreateActivityModal from '../components/CreateActivityModal';
import type { ActivityType } from '../types/activityType';
import { useActivities } from '../hooks/useActivities';
import { formatCreatedDate } from '../utils/formatDate';
import {
  getActivityTypeNameById,
  readStoredActivityTypes,
} from '../utils/activityTypeStorage';

const POLL_INTERVAL_MS = 100;
const MAX_WAIT_MS = 5000;

export default function ActivitiesPage() {
  const {
    activities,
    loading,
    error,
    creating,
    deletingId,
    addActivity,
    removeActivity,
    refetch,
  } = useActivities();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activityTypes, setActivityTypes] = useState<ActivityType[]>(
    () => readStoredActivityTypes() ?? []
  );
  const [waitingForTypes, setWaitingForTypes] = useState(
    () => (readStoredActivityTypes()?.length ?? 0) === 0
  );

  useEffect(() => {
    if (activityTypes.length > 0) {
      setWaitingForTypes(false);
      return;
    }

    const startedAt = Date.now();

    const syncFromStorage = () => {
      const stored = readStoredActivityTypes();
      if (stored && stored.length > 0) {
        setActivityTypes(stored);
        setWaitingForTypes(false);
        return true;
      }
      return false;
    };

    if (syncFromStorage()) return;

    const intervalId = window.setInterval(() => {
      if (syncFromStorage() || Date.now() - startedAt >= MAX_WAIT_MS) {
        window.clearInterval(intervalId);
        setWaitingForTypes(false);
      }
    }, POLL_INTERVAL_MS);

    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === 'activity_types_v1') {
        if (syncFromStorage()) {
          window.clearInterval(intervalId);
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('storage', handleStorage);
    };
  }, [activityTypes.length, isModalOpen]);

  const handleDelete = async (id: string, title: string) => {
    const confirmed = window.confirm(`Delete "${title}"?`);
    if (!confirmed) return;
    await removeActivity(id);
  };

  if (loading || waitingForTypes) {
    return <p className="text-slate-400">Loading activities...</p>;
  }

  if (error && activities.length === 0) {
    return (
      <div className="space-y-3">
        <p className="text-rose-400">{error}</p>
        <button
          type="button"
          onClick={refetch}
          className="rounded border border-slate-700 px-3 py-1.5 text-sm hover:bg-slate-800"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Activities</h1>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-sky-400"
        >
          New
        </button>
      </div>
      {error && <p className="text-sm text-rose-400">{error}</p>}

      {activities.length === 0 ? (
        <p className="text-slate-400">No activities found.</p>
      ) : (
        <ul className="grid gap-3">
          {activities.map((activity) => {
            const isDeleting = deletingId === activity._id;
            const typeName = getActivityTypeNameById(
              activity.type,
              activityTypes
            );

            return (
              <li
                key={activity._id}
                className="flex items-start justify-between gap-4 rounded-lg border border-slate-800 p-4 transition hover:border-slate-600"
              >
                <Link to={`/activities/${activity._id}`} className="min-w-0 flex-1">
                  <h2 className="text-lg font-semibold">{activity.title}</h2>
                  <p className="text-slate-300">{activity.description}</p>
                  <p className="mt-1 text-xs text-slate-400">Type: {typeName}</p>
                  <time
                    dateTime={activity.createdAt}
                    className="shrink-0 text-xs text-slate-400"
                  >
                    {formatCreatedDate(activity.createdAt)}
                  </time>
                </Link>

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => handleDelete(activity._id, activity.title)}
                  className="shrink-0 rounded border border-rose-500/40 px-3 py-1.5 text-sm text-rose-300 transition hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <CreateActivityModal
        isOpen={isModalOpen}
        submitting={creating}
        onClose={() => setIsModalOpen(false)}
        onSubmit={addActivity}
      />
    </section>
  );
}