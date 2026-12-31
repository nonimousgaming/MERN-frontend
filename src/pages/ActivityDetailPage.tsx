import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import UpdateActivityModal from '../components/UpdateActivityModal';
import { useActivity } from '../hooks/useActivity';
import {
  getActivityTypeNameById,
  readStoredActivityTypes,
} from '../utils/activityTypeStorage';
import { formatCreatedDate } from '../utils/formatDate';

function EditIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-4 w-4"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-4 w-4"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

function formatMetric(value: number | null | undefined, suffix = ''): string {
  if (value == null) return '—';
  return suffix ? `${value} ${suffix}` : String(value);
}

function formatPace(
  distance: number | null | undefined,
  duration: number | null | undefined
): string {
  if (distance == null || duration == null) return '—';
  if (
    !Number.isFinite(distance) ||
    !Number.isFinite(duration) ||
    distance <= 0 ||
    duration <= 0
  ) {
    return '—';
  }

  const paceMinutesPerKm = duration / distance;
  const totalSeconds = Math.round(paceMinutesPerKm * 60);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;

  return `${mins}:${String(secs).padStart(2, '0')} /km`;
}

export default function ActivityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { activity, loading, updating, error, updateActivity, deleteActivity } =
    useActivity(id);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const storedActivityTypes = useMemo(
    () => readStoredActivityTypes() ?? [],
    [activity?._id, isModalOpen]
  );

  if (loading) return <p className="text-slate-400">Loading...</p>;
  if (error && !activity) return <p className="text-rose-400">{error}</p>;
  if (!activity) return <p className="text-slate-400">No record found.</p>;

  const typeId =
    typeof activity.type === 'string'
      ? activity.type
      : (activity.type as { _id?: string })?._id ?? '';
  const matchedType = storedActivityTypes.find((item) => item._id === typeId);
  const typeName =
    matchedType?.name ?? getActivityTypeNameById(activity.type, storedActivityTypes);
  const unitType = matchedType?.unitType;

  const showReps = unitType === 0;
  const showDistanceAndDuration = unitType === 1;

  const distanceNum =
    activity.distance == null ? null : Number(activity.distance.valueOf());
  const durationNum =
    activity.duration == null ? null : Number(activity.duration.valueOf());
  const paceLabel = formatPace(distanceNum, durationNum);

  const handleDelete = async () => {
    if (!activity._id || deleting) return;
    const confirmed = window.confirm(`Delete "${activity.title}"?`);
    if (!confirmed) return;

    setDeleteError(null);
    setDeleting(true);

    try {
      await deleteActivity(activity._id);
      navigate('/activities', { replace: true });
    } catch {
      setDeleteError('Could not delete activity. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <Link
        to="/activities"
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-slate-100"
      >
        ← Back to Activities
      </Link>

      <article className="space-y-4 rounded-lg border border-slate-800 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold">{activity.title}</h1>
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400">
              <span>{typeName}</span>
              <span aria-hidden="true" className="text-slate-600">
                •
              </span>
              <time dateTime={activity.createdAt}>
                {formatCreatedDate(activity.createdAt)}
              </time>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={updating || deleting}
              onClick={() => setIsModalOpen(true)}
              aria-label="Update activity"
              title="Update activity"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 text-slate-100 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <EditIcon />
            </button>
            <button
              type="button"
              disabled={updating || deleting}
              onClick={handleDelete}
              aria-label="Delete activity"
              title={deleting ? 'Deleting...' : 'Delete activity'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-500/40 text-rose-300 transition hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <TrashIcon />
            </button>
          </div>
        </div>

        {error && <p className="text-sm text-rose-400">{error}</p>}
        {deleteError && <p className="text-sm text-rose-400">{deleteError}</p>}

        <p className="text-slate-300">{activity.description}</p>

        {showReps && (
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3">
            <p className="text-xs uppercase tracking-wider text-slate-400">Reps</p>
            <p className="mt-1 text-base font-medium text-slate-100">
              {formatMetric(activity.reps)}
            </p>
          </div>
        )}

        {showDistanceAndDuration && (
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3">
              <p className="text-xs uppercase tracking-wider text-slate-400">
                Distance
              </p>
              <p className="mt-1 text-base font-medium text-slate-100">
                {formatMetric(activity.distance, 'km')}
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3">
              <p className="text-xs uppercase tracking-wider text-slate-400">
                Duration
              </p>
              <p className="mt-1 text-base font-medium text-slate-100">
                {formatMetric(activity.duration, 'min')}
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3">
              <p className="text-xs uppercase tracking-wider text-slate-400">
                Pace
              </p>
              <p className="mt-1 text-base font-medium text-slate-100">
                {paceLabel}
              </p>
            </div>
          </div>
        )}
      </article>

      <UpdateActivityModal
        activity={activity}
        isOpen={isModalOpen}
        submitting={updating}
        onClose={() => setIsModalOpen(false)}
        onSubmit={updateActivity}
      />
    </div>
  );
}