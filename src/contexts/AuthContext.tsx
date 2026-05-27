import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearSession,
  getAccessToken,
  loadStoredSession,
  refreshAccessToken,
  setAccessToken,
  subscribeAccessToken,
} from '@/lib/api/client';
import { authApi } from '@/lib/api/auth';
import { User, UserRole } from '@/types/user';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (accessToken: string) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function tokenToUser(token: string): User {
  const payload = JSON.parse(atob(token.split('.')[1])) as {
    sub: string;
    email: string;
    role: UserRole;
  };
  return {
    _id: payload.sub,
    email: payload.email,
    fullName: payload.email.split('@')[0],
    role: payload.role ?? UserRole.INTERN,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    (async () => {
      await loadStoredSession();
      const token = getAccessToken();
      if (token) {
        setUser(tokenToUser(token));
        const refreshed = await refreshAccessToken();
        if (mounted && refreshed) {
          setUser(tokenToUser(refreshed));
        }
      }
      if (mounted) setIsLoading(false);
    })();

    const unsub = subscribeAccessToken((token) => {
      setUser(token ? tokenToUser(token) : null);
    });

    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  const login = useCallback((token: string) => {
    void setAccessToken(token);
    setUser(tokenToUser(token));
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    }
    await clearSession();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
