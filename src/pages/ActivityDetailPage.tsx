import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import UpdateActivityModal from '../components/UpdateActivityModal';
import { useActivity } from '../hooks/useActivity';
import { Link } from 'react-router-dom';
import { formatCreatedDate } from '../utils/formatDate';

export default function ActivityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { activity, loading, updating, error, updateActivity } = useActivity(id);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/activities');
    }
  };

  if (loading) return <p className="text-slate-400">Loading...</p>;
  if (error && !activity) return <p className="text-rose-400">{error}</p>;
  if (!activity) return <p className="text-slate-400">No record found.</p>;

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
          <h1 className="text-2xl font-bold">{activity.title}</h1>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-100 transition hover:bg-slate-800"
          >
            Update
          </button>
        </div>

        {error && <p className="text-sm text-rose-400">{error}</p>}

        <p className="text-slate-300">{activity.description}</p>
        <p className="text-sm text-slate-400">Type: {activity.type}</p>
        <time dateTime={activity.createdAt}>
          {formatCreatedDate(activity.createdAt)}
        </time>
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