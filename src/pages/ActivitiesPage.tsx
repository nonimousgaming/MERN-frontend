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

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-5 w-5"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export default function ActivitiesPage() {
  const {
    activities,
    loading,
    error,
    creating,
    addActivity,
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
          aria-label="New activity"
          title="New activity"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500 text-slate-950 transition hover:bg-sky-400"
        >
          <PlusIcon />
        </button>
      </div>
      {error && <p className="text-sm text-rose-400">{error}</p>}

      {activities.length === 0 ? (
        <p className="text-slate-400">No activities found.</p>
      ) : (
        <ul className="grid gap-3">
          {activities.map((activity) => {
            const typeName = getActivityTypeNameById(
              activity.type,
              activityTypes
            );

            return (
              <li
                key={activity._id}
                className="rounded-lg border border-slate-800 p-4 transition hover:border-slate-600"
              >
                <Link to={`/activities/${activity._id}`} className="block min-w-0">
                  <h2 className="text-lg font-semibold">{activity.title}</h2>
                  <p className="text-slate-300">{activity.description}</p>
                  <p className="mt-1 text-xs text-slate-400">Type: {typeName}</p>
                  <time
                    dateTime={activity.createdAt}
                    className="mt-1 inline-block text-xs text-slate-400"
                  >
                    {formatCreatedDate(activity.createdAt)}
                  </time>
                </Link>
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