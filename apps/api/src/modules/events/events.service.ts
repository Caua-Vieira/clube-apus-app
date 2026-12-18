import { In, MoreThanOrEqual } from 'typeorm';
import type { AccessRole, Event as EventDTO } from '@apus/shared';
import { EventInputSchema, visibleAudiences } from '@apus/shared';
import type { z } from 'zod';

import { AppDataSource } from '../../database/data-source';
import { Event } from '../../entities/Event';
import { HttpError } from '../../middlewares/errors';

type ValidEventInput = z.output<typeof EventInputSchema>;

const repo = () => AppDataSource.getRepository(Event);

export function toDTO(e: Event): EventDTO {
  return {
    id: e.id,
    title: e.title,
    description: e.description,
    type: e.type,
    audience: e.audience,
    location: e.location,
    startsAt: e.startsAt.toISOString(),
    endsAt: e.endsAt?.toISOString() ?? null,
    attachments: (e.attachments ?? [])
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map((a) => ({ id: a.id, name: a.name, mimeType: a.mimeType as EventDTO['attachments'][number]['mimeType'], size: a.size })),
    createdAt: e.createdAt.toISOString(),
  };
}

function fromInput(input: ValidEventInput) {
  return {
    title: input.title,
    description: input.description ?? null,
    type: input.type,
    audience: input.audience,
    location: input.location ?? null,
    startsAt: new Date(input.startsAt),
    endsAt: input.endsAt ? new Date(input.endsAt) : null,
  };
}

export async function listUpcoming(role: AccessRole): Promise<EventDTO[]> {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const audience = In(visibleAudiences(role));

  const events = await repo().find({
    where: [
      { startsAt: MoreThanOrEqual(startOfToday), audience },
      { endsAt: MoreThanOrEqual(new Date()), audience },
    ],
    relations: { attachments: true },
    order: { startsAt: 'ASC' },
  });
  return events.map(toDTO);
}

export async function findById(id: string, role: AccessRole): Promise<EventDTO> {
  // Evento de outro público responde 404, como se não existisse.
  const event = await repo().findOne({
    where: { id, audience: In(visibleAudiences(role)) },
    relations: { attachments: true },
  });
  if (!event) throw new HttpError(404, 'Evento não encontrado');
  return toDTO(event);
}

export async function create(input: ValidEventInput): Promise<EventDTO> {
  const event = repo().create({ ...fromInput(input), attachments: [] });
  await repo().save(event);
  // TODO (branch de notificações): se input.notify, enviar push aos aparelhos cadastrados.
  return toDTO(event);
}

export async function update(id: string, input: ValidEventInput): Promise<EventDTO> {
  const event = await repo().findOne({ where: { id }, relations: { attachments: true } });
  if (!event) throw new HttpError(404, 'Evento não encontrado');

  Object.assign(event, fromInput(input));
  await repo().save(event);
  return toDTO(event);
}

export async function remove(id: string): Promise<void> {
  const { affected } = await repo().delete({ id });
  if (!affected) throw new HttpError(404, 'Evento não encontrado');
}
