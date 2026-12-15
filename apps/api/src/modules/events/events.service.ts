import { MoreThanOrEqual } from 'typeorm';
import type { Event as EventDTO } from '@apus/shared';
import { EventInputSchema } from '@apus/shared';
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
    location: e.location,
    startsAt: e.startsAt.toISOString(),
    endsAt: e.endsAt?.toISOString() ?? null,
    // Uploading to storage comes in a later step; the URL will be built from the key.
    attachments: (e.attachments ?? []).map((a) => ({ id: a.id, name: a.name, url: a.storageKey })),
    createdAt: e.createdAt.toISOString(),
  };
}

function fromInput(input: ValidEventInput) {
  return {
    title: input.title,
    description: input.description ?? null,
    type: input.type,
    location: input.location ?? null,
    startsAt: new Date(input.startsAt),
    endsAt: input.endsAt ? new Date(input.endsAt) : null,
  };
}

/** Upcoming events (including ones happening right now), ordered by date. */
export async function listUpcoming(): Promise<EventDTO[]> {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const events = await repo().find({
    where: [{ startsAt: MoreThanOrEqual(startOfToday) }, { endsAt: MoreThanOrEqual(new Date()) }],
    relations: { attachments: true },
    order: { startsAt: 'ASC' },
  });
  return events.map(toDTO);
}

export async function findById(id: string): Promise<EventDTO> {
  const event = await repo().findOne({ where: { id }, relations: { attachments: true } });
  if (!event) throw new HttpError(404, 'Evento não encontrado');
  return toDTO(event);
}

export async function create(input: ValidEventInput): Promise<EventDTO> {
  const event = repo().create({ ...fromInput(input), attachments: [] });
  await repo().save(event);
  // TODO (notifications branch): if input.notify, send a push to registered devices.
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
