import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout, openSignupModal } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link
          to={isAuthenticated ? '/activities' : '/'}
          className="text-sm font-semibold tracking-wide text-slate-100 transition hover:text-sky-400"
        >
          Activity Tracker
        </Link>

        {isAuthenticated ? (
          <div className="flex items-center gap-4">
            <NavLink
              to="/activities"
              className={({ isActive }) =>
                `text-sm transition ${
                  isActive ? 'font-medium text-sky-400' : 'text-slate-300 hover:text-slate-100'
                }`
              }
            >
              Activities
            </NavLink>

            {user?.email && (
              <span className="hidden text-xs text-slate-400 sm:inline">
                {user.email}
              </span>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-100 transition hover:border-slate-600 hover:bg-slate-800"
            >
              Logout
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={openSignupModal}
            className="rounded-lg bg-sky-500 px-3 py-1.5 text-sm font-medium text-slate-950 transition hover:bg-sky-400"
          >
            Sign up
          </button>
        )}
      </nav>
    </header>
  );
}