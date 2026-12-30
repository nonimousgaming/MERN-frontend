import { type FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { updateUserProfile, type UpdateProfilePayload } from '../api/user';
import { useAuth } from '../context/AuthContext';
import type { UserProfile } from '../types/user';

function PencilIcon() {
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

export default function ProfilePage() {
  const { user, token, updateUser } = useAuth() as {
    user?: UserProfile | null;
    token?: string | null;
    updateUser?: (nextUser: UserProfile | null) => void;
  };

  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [ageInput, setAgeInput] = useState('');
  const [weightInput, setWeightInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) return <p className="text-slate-400">Not signed in.</p>;

  const hasName = Boolean(user.name?.trim());
  const hasAge = user.age != null;
  const hasWeight = user.weight != null;
  const hasAnyField = hasName || hasAge || hasWeight;
  const hasMissingFields = !hasName || !hasAge || !hasWeight;
  const showFormControls = isEditing || hasMissingFields;

  const startEditing = () => {
    setError(null);
    setNameInput(user.name ?? '');
    setAgeInput(user.age != null ? String(user.age) : '');
    setWeightInput(user.weight != null ? String(user.weight) : '');
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setError(null);
    setNameInput('');
    setAgeInput('');
    setWeightInput('');
    setIsEditing(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const payload: UpdateProfilePayload = {};
    const trimmedName = nameInput.trim();
    const trimmedAge = ageInput.trim();
    const trimmedWeight = weightInput.trim();

    if (isEditing || !hasName) {
      if (trimmedName) payload.name = trimmedName;
    }
    if (isEditing || !hasAge) {
      if (trimmedAge) payload.age = Number(trimmedAge);
    }
    if (isEditing || !hasWeight) {
      if (trimmedWeight) payload.weight = Number(trimmedWeight);
    }

    if (Object.keys(payload).length === 0) {
      setError('Please enter at least one detail to save.');
      return;
    }

    setSaving(true);
    try {
      const updated = await updateUserProfile(
        user._id,
        payload,
        token ?? user.token
      );
      const merged: UserProfile = {
        ...user,
        ...updated,
        token: updated.token ?? token ?? user.token,
      };
      updateUser?.(merged);
      setIsEditing(false);
      setNameInput('');
      setAgeInput('');
      setWeightInput('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not update profile');
    } finally {
      setSaving(false);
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

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-lg border border-slate-800 p-6"
      >
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Profile</h1>

          {!isEditing && hasAnyField && (
            <button
              type="button"
              onClick={startEditing}
              aria-label="Edit profile"
              title="Edit profile"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 text-slate-300 transition hover:bg-slate-800 hover:text-slate-100"
            >
              <PencilIcon />
            </button>
          )}
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="profile-name" className="text-sm text-slate-400">
              Name
            </label>
            {isEditing || !hasName ? (
              <input
                id="profile-name"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Enter your name"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-500"
              />
            ) : (
              <p className="text-slate-100">{user.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="profile-age" className="text-sm text-slate-400">
              Age
            </label>
            {isEditing || !hasAge ? (
              <input
                id="profile-age"
                type="number"
                min={0}
                max={130}
                value={ageInput}
                onChange={(e) => setAgeInput(e.target.value)}
                placeholder="Enter your age"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-500"
              />
            ) : (
              <p className="text-slate-100">{user.age}</p>
            )}
          </div>

          <div>
            <label htmlFor="profile-weight" className="text-sm text-slate-400">
              Weight (kg)
            </label>
            {isEditing || !hasWeight ? (
              <input
                id="profile-weight"
                type="number"
                min={0}
                max={500}
                step="0.1"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                placeholder="Enter your weight"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-500"
              />
            ) : (
              <p className="text-slate-100">{user.weight} kg</p>
            )}
          </div>
        </div>

        {error && <p className="text-sm text-rose-400">{error}</p>}

        {showFormControls && (
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save details'}
            </button>

            {isEditing && (
              <button
                type="button"
                onClick={cancelEditing}
                disabled={saving}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>
            )}
          </div>
        )}
      </form>
    </div>
  );
}