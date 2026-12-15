import { z } from 'zod';

/** Who is using the app: club leadership (email + password) or parents and members (club access code). */
export const AccessRole = z.enum(['leadership', 'member']);
export type AccessRole = z.infer<typeof AccessRole>;

/** Leadership login: email and password. */
export const LeadershipLoginSchema = z.object({
  email: z.email('E-mail inválido').transform((v) => v.trim().toLowerCase()),
  password: z.string().min(1, 'Informe a senha'),
});
export type LeadershipLoginInput = z.infer<typeof LeadershipLoginSchema>;

/** Parents and members sign in with just the code shared by the club. */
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
  /** E.g. "Diretor", "Secretária" (shown to users, so kept in Portuguese). */
  position: string;
}

export interface SessionResponse {
  token: string;
  role: AccessRole;
  /** Only present on leadership login. */
  user?: LeadershipUser;
}
