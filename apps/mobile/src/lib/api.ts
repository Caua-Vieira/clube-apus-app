// No celular, "localhost" é o próprio celular: use o IP do PC na rede Wi-Fi (.env do app).
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3333';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

let currentToken: string | null = null;
let onSessionExpired: (() => void) | null = null;

export function configureApi(token: string | null, onExpired: () => void) {
  currentToken = token;
  onSessionExpired = onExpired;
}

export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const sentToken = currentToken;
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(sentToken ? { Authorization: `Bearer ${sentToken}` } : {}),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError(0, 'Sem conexão com o servidor. Verifique sua internet.');
  }

  if (response.status === 204) return undefined as T;

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    // Só derruba a sessão se esta requisição foi com o token atual e ele foi recusado.
    if (response.status === 401 && sentToken && sentToken === currentToken) onSessionExpired?.();
    throw new ApiError(response.status, data.error ?? 'Algo deu errado. Tente novamente.');
  }
  return data as T;
}

// Fonte de imagem servida pela API (fotos de contato e do Sobre); a rota exige o token.
export function mediaSource(id: string) {
  return {
    uri: `${API_URL}/media/${id}`,
    headers: currentToken ? { Authorization: `Bearer ${currentToken}` } : undefined,
    cacheKey: id,
  };
}

// Endereço e cabeçalho para baixar arquivos protegidos (PDF das fichas).
export function authorizedRequest(path: string) {
  return {
    url: `${API_URL}${path}`,
    headers: (currentToken ? { Authorization: `Bearer ${currentToken}` } : {}) as Record<string, string>,
  };
}
