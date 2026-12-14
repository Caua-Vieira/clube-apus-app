import { z } from 'zod';

export const TipoEvento = z.enum(['reuniao', 'evento', 'acampamento']);
export type TipoEvento = z.infer<typeof TipoEvento>;

export const TIPO_EVENTO_ROTULO: Record<TipoEvento, string> = {
  reuniao: 'Reunião',
  evento: 'Evento',
  acampamento: 'Acampamento',
};

/** Dados que a direção envia para criar ou editar um evento. */
export const EventoInputSchema = z
  .object({
    titulo: z.string().trim().min(3, 'Título muito curto').max(120),
    descricao: z.string().trim().max(2000).optional(),
    tipo: TipoEvento,
    local: z.string().trim().max(200).optional(),
    inicio: z.iso.datetime({ offset: true, message: 'Data de início inválida' }),
    fim: z.iso.datetime({ offset: true, message: 'Data de fim inválida' }).optional(),
    /** Se true, os pais recebem uma notificação quando o evento é publicado. */
    notificar: z.boolean().default(true),
  })
  .refine((e) => !e.fim || new Date(e.fim) >= new Date(e.inicio), {
    message: 'O fim precisa ser depois do início',
    path: ['fim'],
  });
export type EventoInput = z.input<typeof EventoInputSchema>;

export interface AnexoEvento {
  id: string;
  nome: string;
  url: string;
}

export interface Evento {
  id: string;
  titulo: string;
  descricao: string | null;
  tipo: TipoEvento;
  local: string | null;
  inicio: string;
  fim: string | null;
  anexos: AnexoEvento[];
  criadoEm: string;
}
