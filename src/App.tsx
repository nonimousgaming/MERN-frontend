import { type ReactNode, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ActivitiesPage from './pages/ActivitiesPage';
import ActivityDetailPage from './pages/ActivityDetailPage';
import HomePage from './pages/HomePage';
import Navbar from './components/Navbar';
import SignupModal from './components/SignupModal'
import {
  readStoredActivityTypes,
  writeStoredActivityTypes,
} from './utils/activityTypeStorage';
import { getAllActivityTypes } from './api/activity-types';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

function AppShell() {
  const { isSignupOpen, closeSignupModal } = useAuth();
  useEffect(() => {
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
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-6">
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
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