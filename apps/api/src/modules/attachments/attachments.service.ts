import {
  ATTACHMENT_MAX_BYTES,
  ATTACHMENT_MAX_PER_EVENT,
  visibleAudiences,
  type AccessRole,
  type AttachmentUploadInput,
  type EventAttachment as AttachmentDTO,
} from '@apus/shared';

import { AppDataSource } from '../../database/data-source';
import { Event } from '../../entities/Event';
import { EventAttachment } from '../../entities/EventAttachment';
import { HttpError } from '../../middlewares/errors';

const repo = () => AppDataSource.getRepository(EventAttachment);

// Confere pelos primeiros bytes, sem confiar no tipo que veio do app.
function matchesType(data: Buffer, mimeType: string): boolean {
  if (mimeType === 'application/pdf') return data.subarray(0, 5).toString('latin1') === '%PDF-';
  if (mimeType === 'image/jpeg') return data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
  if (mimeType === 'image/png') return data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  return false;
}

export async function upload(input: AttachmentUploadInput): Promise<AttachmentDTO> {
  const data = Buffer.from(input.base64, 'base64');
  if (data.length === 0 || data.length > ATTACHMENT_MAX_BYTES) throw new HttpError(400, 'O arquivo precisa ter até 3 MB');
  if (!matchesType(data, input.mimeType)) throw new HttpError(400, 'O conteúdo não é um PDF, JPEG ou PNG válido');

  if (!(await AppDataSource.getRepository(Event).existsBy({ id: input.eventId }))) throw new HttpError(404, 'Evento não encontrado');
  if ((await repo().countBy({ eventId: input.eventId })) >= ATTACHMENT_MAX_PER_EVENT) {
    throw new HttpError(400, `Cada evento aceita até ${ATTACHMENT_MAX_PER_EVENT} arquivos`);
  }

  const saved = await repo().save(
    repo().create({ eventId: input.eventId, name: input.name, mimeType: input.mimeType, size: data.length, data }),
  );
  return { id: saved.id, name: saved.name, mimeType: saved.mimeType as AttachmentDTO['mimeType'], size: saved.size };
}

// O arquivo vale para o mesmo público do evento a que pertence.
export async function findWithData(id: string, role: AccessRole): Promise<EventAttachment> {
  const found = await repo()
    .createQueryBuilder('a')
    .addSelect('a.data')
    .innerJoin('a.event', 'e')
    .where('a.id = :id', { id })
    .andWhere('e.audience IN (:...audiences)', { audiences: visibleAudiences(role) })
    .getOne();
  if (!found) throw new HttpError(404, 'Arquivo não encontrado');
  return found;
}

export async function remove(id: string): Promise<void> {
  const { affected } = await repo().delete({ id });
  if (!affected) throw new HttpError(404, 'Arquivo não encontrado');
}
