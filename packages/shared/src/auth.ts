import { z } from 'zod';

/** Quem está usando o app: a direção (com login) ou pais e membros (com o código do clube). */
export const PerfilAcesso = z.enum(['direcao', 'membro']);
export type PerfilAcesso = z.infer<typeof PerfilAcesso>;

/** Login da direção: e-mail e senha. */
export const LoginDirecaoSchema = z.object({
  email: z.email('E-mail inválido').transform((v) => v.trim().toLowerCase()),
  senha: z.string().min(1, 'Informe a senha'),
});
export type LoginDirecaoInput = z.infer<typeof LoginDirecaoSchema>;

/** Entrada de pais e membros: só o código divulgado pelo clube. */
export const EntradaCodigoSchema = z.object({
  codigo: z
    .string()
    .trim()
    .min(4, 'O código tem pelo menos 4 caracteres')
    .transform((v) => v.toUpperCase()),
});
export type EntradaCodigoInput = z.infer<typeof EntradaCodigoSchema>;

export interface UsuarioDirecao {
  id: string;
  nome: string;
  email: string;
  cargo: string;
}

export interface SessaoResposta {
  token: string;
  perfil: PerfilAcesso;
  /** Presente só no login da direção. */
  usuario?: UsuarioDirecao;
}
