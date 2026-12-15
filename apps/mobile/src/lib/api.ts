/**
 * HTTP client for the API. The URL comes from EXPO_PUBLIC_API_URL (the app's .env file).
 * On a phone, "localhost" is the phone itself: use your PC's IP on the Wi-Fi network.
 */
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

/** Called by the session provider: stores the token and what to do when the API answers 401. */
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
    // Only end the session if this request carried the current token and it was rejected.
    if (response.status === 401 && sentToken && sentToken === currentToken) onSessionExpired?.();
    throw new ApiError(response.status, data.error ?? 'Algo deu errado. Tente novamente.');
  }
  return data as T;
}
