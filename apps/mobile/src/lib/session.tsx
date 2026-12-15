import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { SessionResponse } from '@apus/shared';

import { api, configureApi } from './api';
import { getItem, removeItem, setItem } from './storage';

const STORAGE_KEY = 'apus.session';

interface SessionContextValue {
  session: SessionResponse | null;
  loading: boolean;
  signInWithCode: (code: string) => Promise<void>;
  signInLeadership: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // Hand the token to the API client BEFORE updating state: screens that mount with
  // the new session fire requests in their first effect, and child effects run
  // before the provider's.
  const apply = useCallback((next: SessionResponse | null) => {
    // A 401 on an authenticated request ends the session.
    configureApi(next?.token ?? null, () => {
      configureApi(null, () => {});
      setSession(null);
      void removeItem(STORAGE_KEY);
    });
    setSession(next);
  }, []);

  const persist = useCallback(
    async (next: SessionResponse | null) => {
      if (next) await setItem(STORAGE_KEY, JSON.stringify(next));
      else await removeItem(STORAGE_KEY);
      apply(next);
    },
    [apply],
  );

  const signOut = useCallback(() => persist(null), [persist]);

  // Restore the session saved on the device when the app opens.
  useEffect(() => {
    getItem(STORAGE_KEY)
      .then((saved) => apply(saved ? (JSON.parse(saved) as SessionResponse) : null))
      .catch(() => apply(null))
      .finally(() => setLoading(false));
  }, [apply]);

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      loading,
      signOut,
      signInWithCode: async (code) => {
        await persist(await api<SessionResponse>('/auth/code', { method: 'POST', body: { code } }));
      },
      signInLeadership: async (email, password) => {
        await persist(await api<SessionResponse>('/auth/leadership', { method: 'POST', body: { email, password } }));
      },
    }),
    [session, loading, signOut, persist],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside <SessionProvider>');
  return ctx;
}
