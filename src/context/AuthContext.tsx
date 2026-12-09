import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import { authStorage, SESSION_TIMEOUT_MS, type StoredUser } from '../services/authStorage';
import { useAuthModal } from './AuthModalContext';

export type User = StoredUser;

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (userData: User, token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const ACTIVITY_WRITE_THROTTLE_MS = 15_000; // Write at most once every 15s

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { openLoginModal, closeAuthModals } = useAuthModal();
  const [initialSession] = useState(() => authStorage.loadSession());
  const [user, setUser] = useState<User | null>(initialSession.user);
  const [token, setToken] = useState<string | null>(initialSession.token);
  const [isLoading] = useState(false);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState<string | null>(null);

  const login = useCallback(
    (userData: User, newToken: string) => {
      setUser(userData);
      setToken(newToken);
      setSessionExpiredNotice(null);
      closeAuthModals();
      authStorage.saveSession(userData, newToken);
    },
    [closeAuthModals]
  );

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    authStorage.clearSession();
  }, []);

  // Auto-dismiss non-blocking session expiry notice
  useEffect(() => {
    if (!sessionExpiredNotice) return;
    const timer = window.setTimeout(() => setSessionExpiredNotice(null), 6000);
    return () => window.clearTimeout(timer);
  }, [sessionExpiredNotice]);

  // Throttled, passive inactivity monitor
  useEffect(() => {
    if (!token) return;

    let lastWriteAt = 0;

    const recordActivity = () => {
      const now = Date.now();
      if (now - lastWriteAt < ACTIVITY_WRITE_THROTTLE_MS) return;
      lastWriteAt = now;
      authStorage.touchActivity(now);
    };

    const checkInactivity = () => {
      const lastActive = authStorage.getLastActive();
      if (lastActive !== null && Date.now() - lastActive > SESSION_TIMEOUT_MS) {
        logout();
        setSessionExpiredNotice(
          'Your session has expired due to 1 hour of inactivity. Please log in again.'
        );
        openLoginModal();
      }
    };

    const activityEvents: ReadonlyArray<keyof WindowEventMap> = [
      'mousedown',
      'keydown',
      'scroll',
      'touchstart',
    ];

    activityEvents.forEach((event) => {
      window.addEventListener(event, recordActivity, { passive: true });
    });

    const inactivityTimer = window.setInterval(checkInactivity, 60_000);

    return () => {
      activityEvents.forEach((event) => {
        window.removeEventListener(event, recordActivity);
      });
      window.clearInterval(inactivityTimer);
    };
  }, [token, logout, openLoginModal]);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      token,
      login,
      logout,
      isAuthenticated: !!token,
      isLoading,
    }),
    [user, token, login, logout, isLoading]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      {sessionExpiredNotice && (
        <div
          role="alert"
          className="fixed bottom-4 right-4 z-[9999] max-w-sm rounded-xl bg-amber-950 text-amber-50 border border-amber-700/60 px-4 py-3 text-xs font-medium shadow-xl flex items-start gap-3"
        >
          <span className="leading-relaxed">{sessionExpiredNotice}</span>
          <button
            type="button"
            onClick={() => setSessionExpiredNotice(null)}
            className="text-amber-200 hover:text-white font-bold shrink-0 cursor-pointer"
            aria-label="Dismiss session notification"
          >
            ×
          </button>
        </div>
      )}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
