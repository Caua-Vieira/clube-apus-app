import { z } from 'zod';

export const AnnouncementPriority = z.enum(['normal', 'important']);
export type AnnouncementPriority = z.infer<typeof AnnouncementPriority>;

export const AnnouncementInputSchema = z.object({
  title: z.string().trim().min(3, 'Título muito curto').max(120),
  message: z.string().trim().min(1, 'Escreva a mensagem').max(2000),
  priority: AnnouncementPriority.default('normal'),
  notify: z.boolean().default(true),
});
export type AnnouncementInput = z.input<typeof AnnouncementInputSchema>;

export interface Announcement {
  id: string;
  title: string;
  message: string;
  priority: AnnouncementPriority;
  author: string;
  createdAt: string;
}
