import type { Contact as ContactDTO, ContactsResponse } from '@apus/shared';
import { ContactInputSchema } from '@apus/shared';
import type { z } from 'zod';

import { AppDataSource } from '../../database/data-source';
import { Contact } from '../../entities/Contact';
import { HttpError } from '../../middlewares/errors';
import { getProfile } from '../club/profile.service';
import * as media from '../media/media.service';

type ValidContactInput = z.output<typeof ContactInputSchema>;

const repo = () => AppDataSource.getRepository(Contact);

function toDTO(c: Contact): ContactDTO {
  return { id: c.id, name: c.name, position: c.position, whatsapp: c.whatsapp, photoId: c.photoId };
}

export async function list(): Promise<ContactsResponse> {
  const [profile, contacts] = await Promise.all([
    getProfile(),
    repo().find({ order: { sortOrder: 'ASC', createdAt: 'ASC' } }),
  ]);
  return { parentsGroupUrl: profile.parentsGroupUrl, contacts: contacts.map(toDTO) };
}

export async function findById(id: string): Promise<ContactDTO> {
  const contact = await repo().findOneBy({ id });
  if (!contact) throw new HttpError(404, 'Contato não encontrado');
  return toDTO(contact);
}

export async function create(input: ValidContactInput): Promise<ContactDTO> {
  await media.assertExist([input.photoId]);
  const last = await repo().findOne({ where: {}, order: { sortOrder: 'DESC' } });
  const contact = await repo().save(repo().create({ ...input, sortOrder: (last?.sortOrder ?? 0) + 1 }));
  return toDTO(contact);
}

export async function update(id: string, input: ValidContactInput): Promise<ContactDTO> {
  const contact = await repo().findOneBy({ id });
  if (!contact) throw new HttpError(404, 'Contato não encontrado');

  await media.assertExist([input.photoId]);
  const previousPhoto = contact.photoId;
  Object.assign(contact, input);
  await repo().save(contact);
  if (previousPhoto !== contact.photoId) await media.removeMany([previousPhoto]);
  return toDTO(contact);
}

export async function remove(id: string): Promise<void> {
  const contact = await repo().findOneBy({ id });
  if (!contact) throw new HttpError(404, 'Contato não encontrado');
  await repo().delete({ id });
  await media.removeMany([contact.photoId]);
}

// Troca de lugar com o vizinho de cima ou de baixo na lista.
export async function move(id: string, direction: 'up' | 'down'): Promise<void> {
  const contacts = await repo().find({ order: { sortOrder: 'ASC', createdAt: 'ASC' } });
  const index = contacts.findIndex((c) => c.id === id);
  if (index === -1) throw new HttpError(404, 'Contato não encontrado');

  const target = direction === 'up' ? index - 1 : index + 1;
  if (target < 0 || target >= contacts.length) return;

  [contacts[index], contacts[target]] = [contacts[target], contacts[index]];
  contacts.forEach((c, i) => (c.sortOrder = i + 1));
  await repo().save(contacts);
}
