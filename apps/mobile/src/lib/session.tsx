import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { SessionResponse } from '@apus/shared';

import { api, configureApi } from './api';
import { registerForPush, unregisterFromPush } from './notifications';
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

  // O token vai para o cliente da API ANTES de atualizar o estado: as telas que aparecem
  // com a nova sessão já fazem requisições no primeiro efeito, e efeitos dos filhos rodam antes.
  const apply = useCallback((next: SessionResponse | null) => {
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

  // Desfaz o cadastro do aparelho enquanto o token ainda vale; depois apaga a sessão.
  const signOut = useCallback(async () => {
    await unregisterFromPush();
    await persist(null);
  }, [persist]);

  // Com sessão ativa (login ou app reaberto), garante o aparelho cadastrado para receber avisos.
  // A dependência é o token: trocar de pai para direção cadastra de novo com o papel certo.
  const token = session?.token;
  useEffect(() => {
    if (token) void registerForPush();
  }, [token]);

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
