import { z } from 'zod';

export const AccessRole = z.enum(['leadership', 'member']);
export type AccessRole = z.infer<typeof AccessRole>;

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
