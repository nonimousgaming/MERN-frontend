import { type SubmitEvent, useEffect, useMemo, useState } from 'react';
import type { ActivityType } from '../types/activityType';
import type { Activity, UpdateActivityInput } from '../types/activity';
import {
  getActivityTypeId,
  readStoredActivityTypes,
} from '../utils/activityTypeStorage';

interface UpdateActivityModalProps {
  activity: Activity;
  isOpen: boolean;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (input: UpdateActivityInput) => Promise<boolean>;
}

function toInputValue(value: number | Number | null | undefined): string {
  if (value == null) return '';
  const numeric = typeof value === 'number' ? value : value.valueOf();
  return Number.isFinite(numeric) ? String(numeric) : '';
}

function parseNullableInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

export default function UpdateActivityModal({
  activity,
  isOpen,
  submitting,
  onClose,
  onSubmit,
}: UpdateActivityModalProps) {
  const [title, setTitle] = useState(activity.title);
  const [description, setDescription] = useState(activity.description ?? '');
  const [type, setType] = useState(() => getActivityTypeId(activity.type));
  const [reps, setReps] = useState(() => toInputValue(activity.reps));
  const [distance, setDistance] = useState(() => toInputValue(activity.distance));
  const [duration, setDuration] = useState(() => toInputValue(activity.duration));
  const [activityTypes, setActivityTypes] = useState<ActivityType[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const storedTypes = readStoredActivityTypes() ?? [];
    setActivityTypes(storedTypes);

    const currentTypeId = getActivityTypeId(activity.type);
    const hasCurrentType = storedTypes.some((item) => item._id === currentTypeId);

    setTitle(activity.title);
    setDescription(activity.description ?? '');
    setType(hasCurrentType ? currentTypeId : storedTypes[0]?._id ?? currentTypeId);
    setReps(toInputValue(activity.reps));
    setDistance(toInputValue(activity.distance));
    setDuration(toInputValue(activity.duration));
    setFormError(null);
  }, [isOpen, activity]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  const selectedType = useMemo(
    () => activityTypes.find((item) => item._id === type),
    [activityTypes, type]
  );

  const unitType = selectedType?.unitType;
  const showReps = unitType === 0;
  const showDistanceAndDuration = unitType === 1;

  if (!isOpen) return null;

  const handleTypeChange = (nextTypeId: string) => {
    setType(nextTypeId);
    const nextType = activityTypes.find((item) => item._id === nextTypeId);

    // Clear fields that do not apply to the newly selected unit type
    if (nextType?.unitType === 0) {
      setDistance('');
      setDuration('');
    } else if (nextType?.unitType === 1) {
      setReps('');
    } else {
      setReps('');
      setDistance('');
      setDuration('');
    }
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedTitle) {
      setFormError('Title is required.');
      return;
    }

    if (!type) {
      setFormError('Please select an activity type.');
      return;
    }

    const repsValue = showReps ? parseNullableInput(reps) : null;
    const distanceValue = showDistanceAndDuration
      ? parseNullableInput(distance)
      : null;
    const durationValue = showDistanceAndDuration
      ? parseNullableInput(duration)
      : null;

    if (showReps && reps.trim() !== '' && repsValue === null) {
      setFormError('Reps must be a non-negative number.');
      return;
    }
    if (
      showDistanceAndDuration &&
      distance.trim() !== '' &&
      distanceValue === null
    ) {
      setFormError('Distance must be a non-negative number.');
      return;
    }
    if (
      showDistanceAndDuration &&
      duration.trim() !== '' &&
      durationValue === null
    ) {
      setFormError('Duration must be a non-negative number.');
      return;
    }

    const ok = await onSubmit({
      title: trimmedTitle,
      description: trimmedDescription,
      type,
      reps: repsValue,
      distance: distanceValue,
      duration: durationValue,
    });

    if (ok) {
      onClose();
    } else {
      setFormError('Could not update activity. Please try again.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
      onClick={() => !submitting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="update-activity-title"
    >
      <div
        className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="update-activity-title" className="text-lg font-semibold">
            Update Activity
          </h2>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close modal"
            className="rounded px-2 py-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="update-activity-title" className="mb-1 block text-sm text-slate-300">
              Title
            </label>
            <input
              id="update-activity-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label
              htmlFor="update-activity-description"
              className="mb-1 block text-sm text-slate-300"
            >
              Description
            </label>
            <textarea
              id="update-activity-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="update-activity-type" className="mb-1 block text-sm text-slate-300">
              Type
            </label>
            <select
              id="update-activity-type"
              value={type}
              onChange={(e) => handleTypeChange(e.target.value)}
              disabled={submitting || activityTypes.length === 0}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none disabled:opacity-50"
              required
            >
              {activityTypes.length === 0 && (
                <option value="">No activity types available</option>
              )}
              {activityTypes.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          {showReps && (
            <div>
              <label htmlFor="update-activity-reps" className="mb-1 block text-sm text-slate-300">
                Reps
              </label>
              <input
                id="update-activity-reps"
                type="number"
                min={0}
                step="1"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                placeholder="12"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              />
            </div>
          )}

          {showDistanceAndDuration && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="update-activity-distance"
                  className="mb-1 flex items-baseline justify-between text-sm text-slate-300"
                >
                  <span>Distance</span>
                  <span className="text-xs text-slate-400">km</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    id="update-activity-distance"
                    type="number"
                    min={0}
                    step="any"
                    value={distance}
                    onChange={(e) => setDistance(e.target.value)}
                    placeholder="5.0"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2 pr-11 pl-3 text-sm focus:border-sky-500 focus:outline-none"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 text-xs font-medium text-slate-400"
                  >
                    km
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="update-activity-duration"
                  className="mb-1 flex items-baseline justify-between text-sm text-slate-300"
                >
                  <span>Duration</span>
                  <span className="text-xs text-slate-400">min</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    id="update-activity-duration"
                    type="number"
                    min={0}
                    step="any"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="30"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2 pr-12 pl-3 text-sm focus:border-sky-500 focus:outline-none"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 text-xs font-medium text-slate-400"
                  >
                    min
                  </span>
                </div>
              </div>
            </div>
          )}

          {formError && <p className="text-sm text-rose-400">{formError}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !type}
              className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}