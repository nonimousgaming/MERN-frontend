import { type ReactNode, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ActivitiesPage from './pages/ActivitiesPage';
import ActivityDetailPage from './pages/ActivityDetailPage';
import ProfilePage from './pages/ProfilePage';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import Navbar from './components/Navbar';
import SignupModal from './components/SignupModal'
import {
  readStoredActivityTypes,
  writeStoredActivityTypes,
} from './utils/activityTypeStorage';
import { getAllActivityTypes } from './api/activity-types';

function LinkedInIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="h-4 w-4"
    >
      <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19ZM8.34 17.34V10.67H6.12V17.34H8.34ZM7.23 9.76C8.01 9.76 8.49 9.24 8.49 8.59C8.48 7.93 8.01 7.42 7.25 7.42C6.49 7.42 6 7.93 6 8.59C6 9.24 6.47 9.76 7.22 9.76H7.23ZM18 17.34V13.56C18 11.53 16.92 10.58 15.48 10.58C14.32 10.58 13.8 11.22 13.51 11.67V10.67H11.29C11.32 11.27 11.29 17.34 11.29 17.34H13.51V13.62C13.51 13.42 13.52 13.22 13.58 13.08C13.74 12.68 14.11 12.27 14.72 12.27C15.52 12.27 15.81 12.88 15.81 13.77V17.34H18Z" />
    </svg>
  );
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

function AppShell() {
  const { isAuthenticated, isSignupOpen, closeSignupModal } = useAuth();
  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    if (readStoredActivityTypes() !== null) {
      return;
    }

    const controller = new AbortController();

    getAllActivityTypes(controller.signal)
      .then((types) => {
        if (!controller.signal.aborted) {
          writeStoredActivityTypes(types);
        }
      })
      .catch(() => {
        // Leave localStorage unpopulated so modals/pages can still fall back to fetching
      });

    return () => controller.abort();
  }, [isAuthenticated]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/activities"
            element={
              <ProtectedRoute>
                <ActivitiesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/activities/:id"
            element={
              <ProtectedRoute>
                <ActivityDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/about"
            element={
              <ProtectedRoute>
                <AboutPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="border-t border-slate-800 bg-slate-900/60">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-400 sm:flex-row">
          <p>Developed by John Paul Navarro</p>
          <nav aria-label="Footer navigation" className="flex items-center gap-4">
            <a
              href="https://www.linkedin.com/in/john-paul-navarro-0769201ba/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="inline-flex items-center text-slate-400 transition hover:text-slate-200"
            >
              <LinkedInIcon />
            </a>
          </nav>
        </div>
      </footer>
      <SignupModal isOpen={isSignupOpen} onClose={closeSignupModal} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AuthProvider>
  );
}