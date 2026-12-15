import type { MediaUploadInput } from '@apus/shared';
import { In } from 'typeorm';

import { AppDataSource } from '../../database/data-source';
import { Media } from '../../entities/Media';
import { HttpError } from '../../middlewares/errors';

const MAX_BYTES = 2 * 1024 * 1024;

const repo = () => AppDataSource.getRepository(Media);

// Confere pelos primeiros bytes, sem confiar no mimeType que veio do app.
function matchesType(data: Buffer, mimeType: string): boolean {
  if (mimeType === 'image/jpeg') return data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
  if (mimeType === 'image/png') return data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  return false;
}

export async function upload(input: MediaUploadInput): Promise<{ id: string }> {
  const data = Buffer.from(input.base64, 'base64');
  if (data.length === 0 || data.length > MAX_BYTES) throw new HttpError(400, 'A imagem precisa ter até 2 MB');
  if (!matchesType(data, input.mimeType)) throw new HttpError(400, 'Envie uma imagem JPEG ou PNG');

  const media = await repo().save(repo().create({ mimeType: input.mimeType, size: data.length, data }));
  return { id: media.id };
}

export async function findWithData(id: string): Promise<Media> {
  const media = await repo()
    .createQueryBuilder('m')
    .addSelect('m.data')
    .where('m.id = :id', { id })
    .getOne();
  if (!media) throw new HttpError(404, 'Imagem não encontrada');
  return media;
}

// Garante que as fotos escolhidas foram mesmo enviadas antes de salvar o contato ou o Sobre.
export async function assertExist(ids: (string | null | undefined)[]): Promise<void> {
  const valid = [...new Set(ids.filter((id): id is string => !!id))];
  if (valid.length === 0) return;
  const found = await repo().countBy({ id: In(valid) });
  if (found !== valid.length) throw new HttpError(400, 'Foto não encontrada. Envie a imagem de novo');
}

// Chamado quando uma foto é trocada ou removida, para não acumular imagens órfãs no banco.
export async function removeMany(ids: (string | null | undefined)[]): Promise<void> {
  const valid = ids.filter((id): id is string => !!id);
  if (valid.length > 0) await repo().delete({ id: In(valid) });
}
