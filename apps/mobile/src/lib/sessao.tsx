import { lerItem, removerItem, salvarItem } from './armazenamento';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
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

  // O token vai para o cliente da API ANTES de atualizar o estado: as telas que
  // aparecem com a nova sessão já disparam requisições no primeiro efeito, e os
  // efeitos dos filhos rodam antes dos do provider.
  const aplicar = useCallback((nova: SessaoResposta | null) => {
    configurarApi(nova?.token ?? null, () => void sairRef.current());
    setSessao(nova);
  }, []);

  const salvar = useCallback(
    async (nova: SessaoResposta | null) => {
      if (nova) await salvarItem(CHAVE, JSON.stringify(nova));
      else await removerItem(CHAVE);
      aplicar(nova);
    },
    [aplicar],
  );

  const sair = useCallback(() => salvar(null), [salvar]);
  // Um 401 com token encerra a sessão.
  const sairRef = useRef(sair);
  sairRef.current = sair;

  // Recupera a sessão salva no aparelho ao abrir o app.
  useEffect(() => {
    lerItem(CHAVE)
      .then((salva) => aplicar(salva ? (JSON.parse(salva) as SessaoResposta) : null))
      .catch(() => aplicar(null))
      .finally(() => setCarregando(false));
  }, [aplicar]);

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
