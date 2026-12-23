import { type SubmitEvent, useEffect, useState } from 'react';
import type { ActivityType } from '../types/activityType';
import type { CreateActivityInput } from '../types/activity';
import { readStoredActivityTypes } from '../utils/activityTypeStorage';

interface CreateActivityModalProps {
  isOpen: boolean;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (input: CreateActivityInput) => Promise<boolean>;
}

export default function CreateActivityModal({
  isOpen,
  submitting,
  onClose,
  onSubmit,
}: CreateActivityModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('');
  const [activityTypes, setActivityTypes] = useState<ActivityType[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const storedTypes = readStoredActivityTypes() ?? [];
    setActivityTypes(storedTypes);
    setType((prev) => prev || storedTypes[0]?._id || '');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedTitle || !trimmedDescription) {
      setFormError('Title and description are required.');
      return;
    }

    if (!type) {
      setFormError('Please select an activity type.');
      return;
    }

    const ok = await onSubmit({
      title: trimmedTitle,
      description: trimmedDescription,
      type,
    });

    if (ok) {
      setTitle('');
      setDescription('');
      setType(activityTypes[0]?._id ?? '');
      onClose();
    } else {
      setFormError('Could not save activity. Please try again.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
      onClick={() => !submitting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-activity-title"
    >
      <div
        className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="create-activity-title" className="text-lg font-semibold">
            New Activity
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
            <label htmlFor="activity-title" className="mb-1 block text-sm text-slate-300">
              Title
            </label>
            <input
              id="activity-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Morning run"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label htmlFor="activity-description" className="mb-1 block text-sm text-slate-300">
              Description
            </label>
            <textarea
              id="activity-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="5km easy pace around the park"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label htmlFor="activity-type" className="mb-1 block text-sm text-slate-300">
              Type
            </label>
            <select
              id="activity-type"
              value={type}
              onChange={(e) => setType(e.target.value)}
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
              {submitting ? 'Saving...' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}