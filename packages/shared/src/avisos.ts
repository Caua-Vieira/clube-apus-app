import { z } from 'zod';

export const PrioridadeAviso = z.enum(['normal', 'importante']);
export type PrioridadeAviso = z.infer<typeof PrioridadeAviso>;

export const AvisoInputSchema = z.object({
  titulo: z.string().trim().min(3, 'Título muito curto').max(120),
  mensagem: z.string().trim().min(1, 'Escreva a mensagem').max(2000),
  prioridade: PrioridadeAviso.default('normal'),
  notificar: z.boolean().default(true),
});
export type AvisoInput = z.input<typeof AvisoInputSchema>;

export interface Aviso {
  id: string;
  titulo: string;
  mensagem: string;
  prioridade: PrioridadeAviso;
  autor: string;
  criadoEm: string;
}
