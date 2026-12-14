import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { SessaoResposta } from '@apus/shared';

import { api, configurarApi } from './api';

const CHAVE = 'apus.sessao';

interface SessaoContexto {
  sessao: SessaoResposta | null;
  carregando: boolean;
  entrarComCodigo: (codigo: string) => Promise<void>;
  entrarDirecao: (email: string, senha: string) => Promise<void>;
  sair: () => Promise<void>;
}

const Contexto = createContext<SessaoContexto | null>(null);

export function SessaoProvider({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<SessaoResposta | null>(null);
  const [carregando, setCarregando] = useState(true);

  const salvar = useCallback(async (nova: SessaoResposta | null) => {
    if (nova) await SecureStore.setItemAsync(CHAVE, JSON.stringify(nova));
    else await SecureStore.deleteItemAsync(CHAVE);
    setSessao(nova);
  }, []);

  const sair = useCallback(() => salvar(null), [salvar]);

  // Recupera a sessão salva no aparelho ao abrir o app.
  useEffect(() => {
    SecureStore.getItemAsync(CHAVE)
      .then((salva) => setSessao(salva ? (JSON.parse(salva) as SessaoResposta) : null))
      .catch(() => setSessao(null))
      .finally(() => setCarregando(false));
  }, []);

  // Mantém o cliente da API com o token atual; um 401 encerra a sessão.
  useEffect(() => {
    configurarApi(sessao?.token ?? null, () => void sair());
  }, [sessao, sair]);

  const valor = useMemo<SessaoContexto>(
    () => ({
      sessao,
      carregando,
      sair,
      entrarComCodigo: async (codigo) => {
        await salvar(await api<SessaoResposta>('/auth/codigo', { metodo: 'POST', corpo: { codigo } }));
      },
      entrarDirecao: async (email, senha) => {
        await salvar(await api<SessaoResposta>('/auth/direcao', { metodo: 'POST', corpo: { email, senha } }));
      },
    }),
    [sessao, carregando, sair, salvar],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useSessao(): SessaoContexto {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useSessao precisa estar dentro de <SessaoProvider>');
  return ctx;
}
