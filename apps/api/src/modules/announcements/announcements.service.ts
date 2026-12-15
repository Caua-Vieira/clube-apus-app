import type { Announcement as AnnouncementDTO } from '@apus/shared';
import { AnnouncementInputSchema } from '@apus/shared';
import type { z } from 'zod';

import { AppDataSource } from '../../database/data-source';
import { Announcement } from '../../entities/Announcement';
import { HttpError } from '../../middlewares/errors';
import { sendToAll } from '../notifications/notifications.service';

type ValidAnnouncementInput = z.output<typeof AnnouncementInputSchema>;

const repo = () => AppDataSource.getRepository(Announcement);

function toDTO(a: Announcement): AnnouncementDTO {
  return {
    id: a.id,
    title: a.title,
    message: a.message,
    priority: a.priority,
    author: a.author?.name ?? 'Direção',
    createdAt: a.createdAt.toISOString(),
  };
}

export async function list(limit = 30): Promise<AnnouncementDTO[]> {
  const announcements = await repo().find({
    relations: { author: true },
    order: { createdAt: 'DESC' },
    take: limit,
  });
  return announcements.map(toDTO);
}

export async function findById(id: string): Promise<AnnouncementDTO> {
  const announcement = await repo().findOne({ where: { id }, relations: { author: true } });
  if (!announcement) throw new HttpError(404, 'Aviso não encontrado');
  return toDTO(announcement);
}

export async function create(input: ValidAnnouncementInput, authorId: string): Promise<AnnouncementDTO> {
  const announcement = await repo().save(
    repo().create({
      title: input.title,
      message: input.message,
      priority: input.priority,
      authorId,
    }),
  );
  if (input.notify) {
    void sendToAll({
      title: input.priority === 'important' ? `Importante: ${announcement.title}` : announcement.title,
      body: preview(announcement.message),
      data: { kind: 'announcement', announcementId: announcement.id },
    });
  }
  const saved = await repo().findOneOrFail({ where: { id: announcement.id }, relations: { author: true } });
  return toDTO(saved);
}

export async function update(id: string, input: ValidAnnouncementInput): Promise<AnnouncementDTO> {
  const announcement = await repo().findOne({ where: { id }, relations: { author: true } });
  if (!announcement) throw new HttpError(404, 'Aviso não encontrado');

  Object.assign(announcement, { title: input.title, message: input.message, priority: input.priority });
  await repo().save(announcement);
  return toDTO(announcement);
}

export async function remove(id: string): Promise<void> {
  const { affected } = await repo().delete({ id });
  if (!affected) throw new HttpError(404, 'Aviso não encontrado');
}

// A notificação mostra só o começo; o texto completo fica no app.
function preview(message: string): string {
  const oneLine = message.replace(/\s+/g, ' ').trim();
  return oneLine.length > 140 ? `${oneLine.slice(0, 137)}...` : oneLine;
}
