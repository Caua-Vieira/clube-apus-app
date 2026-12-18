import { z } from 'zod';

import { Audience } from './auth';

export const AnnouncementPriority = z.enum(['normal', 'important']);
export type AnnouncementPriority = z.infer<typeof AnnouncementPriority>;

export const AnnouncementInputSchema = z.object({
  title: z.string().trim().min(3, 'Título muito curto').max(120),
  message: z.string().trim().min(1, 'Escreva a mensagem').max(2000),
  priority: AnnouncementPriority.default('normal'),
  audience: Audience.default('all'),
  notify: z.boolean().default(true),
});
export type AnnouncementInput = z.input<typeof AnnouncementInputSchema>;

export interface Announcement {
  id: string;
  title: string;
  message: string;
  priority: AnnouncementPriority;
  audience: Audience;
  author: string;
  createdAt: string;
}
