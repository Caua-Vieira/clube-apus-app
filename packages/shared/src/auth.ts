import { z } from 'zod';

// leadership = direção (e-mail e senha, acessa o painel); board = diretoria (código próprio, só lê);
// member = responsáveis (código do clube). 'member' mantém o nome antigo para não derrubar as sessões abertas.
export const AccessRole = z.enum(['leadership', 'board', 'member']);
export type AccessRole = z.infer<typeof AccessRole>;

// Para quem uma informação é publicada. A direção enxerga tudo, então não aparece aqui.
export const Audience = z.enum(['all', 'board', 'guardians']);
export type Audience = z.infer<typeof Audience>;

export const AUDIENCE_LABEL: Record<Audience, string> = {
  all: 'Todos',
  board: 'Diretoria',
  guardians: 'Responsáveis',
};

/** Públicos que cada tipo de sessão pode ler. */
export function visibleAudiences(role: AccessRole): Audience[] {
  if (role === 'leadership') return ['all', 'board', 'guardians'];
  if (role === 'board') return ['all', 'board'];
  return ['all', 'guardians'];
}

export const LeadershipLoginSchema = z.object({
  email: z.email('E-mail inválido').transform((v) => v.trim().toLowerCase()),
  password: z.string().min(1, 'Informe a senha'),
});
export type LeadershipLoginInput = z.infer<typeof LeadershipLoginSchema>;

export const AccessCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(4, 'O código tem pelo menos 4 caracteres')
    .transform((v) => v.toUpperCase()),
});
export type AccessCodeInput = z.infer<typeof AccessCodeSchema>;

export interface LeadershipUser {
  id: string;
  name: string;
  email: string;
  position: string;
}

export interface SessionResponse {
  token: string;
  role: AccessRole;
  /** Presente só no login da direção. */
  user?: LeadershipUser;
}
