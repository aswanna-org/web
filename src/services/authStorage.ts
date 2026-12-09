export interface StoredUser {
  id: string;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  role: string;
}

const TOKEN_KEY = 'admin_token';
const LEGACY_TOKEN_KEY = 'token';
const USER_KEY = 'admin_user';
const LAST_ACTIVE_KEY = 'admin_last_active';

export const SESSION_TIMEOUT_MS = 3_600_000; // 1 hour

export const authStorage = {
  getToken(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY) || localStorage.getItem(LEGACY_TOKEN_KEY);
    } catch {
      return null;
    }
  },

  getAuthHeaders(): Record<string, string> {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  },

  getLastActive(): number | null {
    try {
      const raw = localStorage.getItem(LAST_ACTIVE_KEY);
      if (!raw) return null;
      const parsed = parseInt(raw, 10);
      return Number.isNaN(parsed) ? null : parsed;
    } catch {
      return null;
    }
  },

  touchActivity(timestamp: number = Date.now()): void {
    try {
      localStorage.setItem(LAST_ACTIVE_KEY, timestamp.toString());
    } catch {
      // Ignore storage write errors (quota / private browsing)
    }
  },

  saveSession(user: StoredUser, token: string): void {
    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      localStorage.setItem(LAST_ACTIVE_KEY, Date.now().toString());
    } catch {
      // Ignore storage write errors
    }
  },

  clearSession(): void {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(LAST_ACTIVE_KEY);
    } catch {
      // Ignore storage removal errors
    }
  },

  loadSession(): { user: StoredUser | null; token: string | null } {
    try {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      const storedUser = localStorage.getItem(USER_KEY);

      if (!storedToken || !storedUser) {
        return { user: null, token: null };
      }

      const now = Date.now();
      const lastActive = this.getLastActive();
      if (lastActive !== null && now - lastActive > SESSION_TIMEOUT_MS) {
        this.clearSession();
        return { user: null, token: null };
      }

      const parsedUser: unknown = JSON.parse(storedUser);
      if (
        parsedUser &&
        typeof parsedUser === 'object' &&
        typeof (parsedUser as StoredUser).id === 'string'
      ) {
        this.touchActivity(now);
        return { user: parsedUser as StoredUser, token: storedToken };
      }

      this.clearSession();
      return { user: null, token: null };
    } catch {
      this.clearSession();
      return { user: null, token: null };
    }
  },
};
