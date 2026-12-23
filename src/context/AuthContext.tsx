import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { loginRequest, signupRequest, type AuthUser } from '../api/auth';
import { getStoredToken } from '../api/authHeaders';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isSignupOpen: boolean;
  openSignupModal: () => void;
  closeSignupModal: () => void;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => void;
}
const USER_STORAGE_KEY = 'user';
const TOKEN_STORAGE_KEY = 'token';

function readInitialUser(): AuthUser | null {
  const token = getStoredToken();
  const raw = localStorage.getItem(USER_STORAGE_KEY);
  if (!token || !raw) return null;

  try {
    const parsed = JSON.parse(raw) as AuthUser;
    return parsed.token ? parsed : { ...parsed, token };
  } catch {
    return null;
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(readInitialUser);
  const [isSignupOpen, setIsSignupOpen] = useState(false);

  const openSignupModal = useCallback(() => setIsSignupOpen(true), []);
  const closeSignupModal = useCallback(() => setIsSignupOpen(false), []);

  const login = useCallback(async (email: string, password: string) => {
    const authUser = await loginRequest(email, password);
    localStorage.setItem(TOKEN_STORAGE_KEY, authUser.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authUser));
    setUser(authUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
  }, []);

  const signup = useCallback(async (email: string, password: string) => {
    const authUser = await signupRequest(email, password);
    localStorage.setItem(TOKEN_STORAGE_KEY, authUser.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authUser));
    setUser(authUser);
  }, []);

const value = useMemo<AuthContextValue>(
  () => ({
    user,
    token: user?.token ?? null,
    isAuthenticated: Boolean(user?.token),
    isSignupOpen,
    openSignupModal,
    closeSignupModal,
    login,
    signup,
    logout,
  }),
  [
    user,
    isSignupOpen,
    openSignupModal,
    closeSignupModal,
    login,
    signup,
    logout,
  ]
);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}