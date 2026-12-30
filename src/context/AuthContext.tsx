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
  updateUser: (nextUser: AuthUser | null) => void;
  logout: () => void;
}

const USER_STORAGE_KEY = 'user';
const TOKEN_STORAGE_KEY = 'token';
const ACTIVITY_TYPE_STORAGE_KEY = 'activity_types_v1';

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

  const persistUser = useCallback((nextUser: AuthUser | null) => {
    if (nextUser) {
      if (nextUser.token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, nextUser.token);
      }
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      localStorage.removeItem(ACTIVITY_TYPE_STORAGE_KEY);
    }
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const authUser = await loginRequest(email, password);
      persistUser(authUser);
    },
    [persistUser]
  );

  const logout = useCallback(() => {
    persistUser(null);
  }, [persistUser]);

  const signup = useCallback(
    async (email: string, password: string) => {
      const authUser = await signupRequest(email, password);
      persistUser(authUser);
    },
    [persistUser]
  );

  const updateUser = useCallback(
    (nextUser: AuthUser | null) => {
      persistUser(nextUser);
    },
    [persistUser]
  );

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
      updateUser,
      logout,
    }),
    [
      user,
      isSignupOpen,
      openSignupModal,
      closeSignupModal,
      login,
      signup,
      updateUser,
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