import { z } from 'zod';

import { Audience } from './auth';

export const EventType = z.enum(['meeting', 'event', 'campout']);
export type EventType = z.infer<typeof EventType>;

export const EVENT_TYPE_LABEL: Record<EventType, string> = {
  meeting: 'Reunião',
  event: 'Evento',
  campout: 'Acampamento',
};

export const EventInputSchema = z
  .object({
    title: z.string().trim().min(3, 'Título muito curto').max(120),
    description: z.string().trim().max(2000).optional(),
    type: EventType,
    location: z.string().trim().max(200).optional(),
    startsAt: z.iso.datetime({ offset: true, message: 'Data de início inválida' }),
    endsAt: z.iso.datetime({ offset: true, message: 'Data de fim inválida' }).optional(),
    audience: Audience.default('all'),
    notify: z.boolean().default(true),
  })
  .refine((e) => !e.endsAt || new Date(e.endsAt) >= new Date(e.startsAt), {
    message: 'O fim precisa ser depois do início',
    path: ['endsAt'],
  });
export type EventInput = z.input<typeof EventInputSchema>;

// Documentos do evento (autorização de saída, lista de materiais, cartaz...).
export const ATTACHMENT_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png'] as const;
export const ATTACHMENT_MAX_BYTES = 3 * 1024 * 1024;
export const ATTACHMENT_MAX_PER_EVENT = 5;

export const AttachmentUploadSchema = z.object({
  eventId: z.uuid('Evento inválido'),
  name: z.string().trim().min(1, 'Nome do arquivo vazio').max(160),
  mimeType: z.enum(ATTACHMENT_MIME_TYPES, { message: 'Envie um PDF, JPEG ou PNG' }),
  // Base64 de até 3 MB (o limite real é conferido nos bytes, na API).
  base64: z.string().min(1).max(Math.ceil((ATTACHMENT_MAX_BYTES * 4) / 3) + 8),
});
export type AttachmentUploadInput = z.infer<typeof AttachmentUploadSchema>;

export interface EventAttachment {
  id: string;
  name: string;
  mimeType: (typeof ATTACHMENT_MIME_TYPES)[number];
  size: number;
}

export interface Event {
  id: string;
  title: string;
  description: string | null;
  type: EventType;
  audience: Audience;
  location: string | null;
  startsAt: string;
  endsAt: string | null;
  attachments: EventAttachment[];
  createdAt: string;
}
