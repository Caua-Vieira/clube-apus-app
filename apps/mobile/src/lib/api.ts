/**
 * Cliente HTTP da API. A URL vem de EXPO_PUBLIC_API_URL (arquivo .env do app).
 * No celular, "localhost" é o próprio celular: use o IP do seu PC na rede Wi-Fi.
 */
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3333';

export class ErroApi extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

let tokenAtual: string | null = null;
let aoExpirarSessao: (() => void) | null = null;

/** Chamado pela sessão: guarda o token e o que fazer quando a API responder 401. */
export function configurarApi(token: string | null, aoExpirar: () => void) {
  tokenAtual = token;
  aoExpirarSessao = aoExpirar;
}

export async function api<T>(caminho: string, opcoes: { metodo?: string; corpo?: unknown } = {}): Promise<T> {
  const tokenEnviado = tokenAtual;
  let resposta: Response;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      method: opcoes.metodo ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(tokenEnviado ? { Authorization: `Bearer ${tokenEnviado}` } : {}),
      },
      body: opcoes.corpo === undefined ? undefined : JSON.stringify(opcoes.corpo),
    });
  } catch {
    throw new ErroApi(0, 'Sem conexão com o servidor. Verifique sua internet.');
  }

  if (resposta.status === 204) return undefined as T;

  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    // Só derruba a sessão se esta requisição foi com o token atual (e ele foi recusado).
    if (resposta.status === 401 && tokenEnviado && tokenEnviado === tokenAtual) aoExpirarSessao?.();
    throw new ErroApi(resposta.status, dados.erro ?? 'Algo deu errado. Tente novamente.');
  }
  return dados as T;
}
