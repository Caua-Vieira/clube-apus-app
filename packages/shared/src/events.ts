import { z } from 'zod';

export const EventType = z.enum(['meeting', 'event', 'campout']);
export type EventType = z.infer<typeof EventType>;

/** Labels shown in the app. */
export const EVENT_TYPE_LABEL: Record<EventType, string> = {
  meeting: 'Reunião',
  event: 'Evento',
  campout: 'Acampamento',
};

/** Payload leadership sends to create or update an event. */
export const EventInputSchema = z
  .object({
    title: z.string().trim().min(3, 'Título muito curto').max(120),
    description: z.string().trim().max(2000).optional(),
    type: EventType,
    location: z.string().trim().max(200).optional(),
    startsAt: z.iso.datetime({ offset: true, message: 'Data de início inválida' }),
    endsAt: z.iso.datetime({ offset: true, message: 'Data de fim inválida' }).optional(),
    /** When true, parents get a push notification once the event is published. */
    notify: z.boolean().default(true),
  })
  .refine((e) => !e.endsAt || new Date(e.endsAt) >= new Date(e.startsAt), {
    message: 'O fim precisa ser depois do início',
    path: ['endsAt'],
  });
export type EventInput = z.input<typeof EventInputSchema>;

export interface EventAttachment {
  id: string;
  name: string;
  url: string;
}

export interface Event {
  id: string;
  title: string;
  description: string | null;
  type: EventType;
  location: string | null;
  startsAt: string;
  endsAt: string | null;
  attachments: EventAttachment[];
  createdAt: string;
}
