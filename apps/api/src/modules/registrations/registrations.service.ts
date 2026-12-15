import type { RegistrationInput, RegistrationStatus, RegistrationSummary, RegistrationValues } from '@apus/shared';
import { sanitizeRegistration } from '@apus/shared';

import { AppDataSource } from '../../database/data-source';
import { Registration } from '../../entities/Registration';
import { HttpError } from '../../middlewares/errors';

const repo = () => AppDataSource.getRepository(Registration);

const str = (values: RegistrationValues, key: string) => (typeof values[key] === 'string' ? (values[key] as string) : '');

function toSummary(r: Registration): RegistrationSummary {
  return {
    id: r.id,
    fullName: r.fullName,
    role: str(r.values, 'role'),
    birthDate: str(r.values, 'birthDate'),
    guardianName: str(r.values, 'guardianName'),
    status: r.status,
    createdAt: r.createdAt.toISOString(),
    enteredAt: r.enteredAt?.toISOString() ?? null,
  };
}

export async function create(input: RegistrationInput): Promise<{ id: string }> {
  const values = sanitizeRegistration(input.values);
  const saved = await repo().save(
    repo().create({ fullName: str(values, 'fullName'), values, signature: input.signature }),
  );
  return { id: saved.id };
}

export async function list(): Promise<RegistrationSummary[]> {
  // Pendentes primeiro; dentro de cada grupo, as mais recentes no topo.
  const rows = await repo().find({ select: { id: true, fullName: true, values: true, status: true, enteredAt: true, createdAt: true } });
  return rows
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
      return b.createdAt.getTime() - a.createdAt.getTime();
    })
    .map(toSummary);
}

export async function findOrFail(id: string): Promise<Registration> {
  const row = await repo().findOneBy({ id });
  if (!row) throw new HttpError(404, 'Ficha não encontrada');
  return row;
}

export async function setStatus(id: string, status: RegistrationStatus): Promise<void> {
  const row = await findOrFail(id);
  row.status = status;
  row.enteredAt = status === 'entered' ? new Date() : null;
  await repo().save(row);
}

export async function remove(id: string): Promise<void> {
  const result = await repo().delete({ id });
  if (!result.affected) throw new HttpError(404, 'Ficha não encontrada');
}
