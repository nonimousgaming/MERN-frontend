import { type SubmitEvent, useEffect, useState } from 'react';
import type { Activity, UpdateActivityInput } from '../types/activity';

interface UpdateActivityModalProps {
  activity: Activity;
  isOpen: boolean;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (input: UpdateActivityInput) => Promise<boolean>;
}

export default function UpdateActivityModal({
  activity,
  isOpen,
  submitting,
  onClose,
  onSubmit,
}: UpdateActivityModalProps) {
  const [title, setTitle] = useState(activity.title);
  const [description, setDescription] = useState(activity.description);
  const [type, setType] = useState(String(activity.type));
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(activity.title);
    setDescription(activity.description);
    setType(String(activity.type));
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

  if (!isOpen) return null;

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const parsedType = Number(type);

    if (!trimmedTitle || !trimmedDescription) {
      setFormError('Title and description are required.');
      return;
    }

    if (!Number.isInteger(parsedType)) {
      setFormError('Type must be a whole number.');
      return;
    }

    const ok = await onSubmit({
      title: trimmedTitle,
      description: trimmedDescription,
      type: parsedType,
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
              required
            />
          </div>

          <div>
            <label htmlFor="update-activity-type" className="mb-1 block text-sm text-slate-300">
              Type (Int32)
            </label>
            <input
              id="update-activity-type"
              type="number"
              step={1}
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              required
            />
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
              disabled={submitting}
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