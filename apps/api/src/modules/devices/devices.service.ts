import type { PushDeviceInput } from '@apus/shared';
import { In } from 'typeorm';

import { AppDataSource } from '../../database/data-source';
import { PushDevice } from '../../entities/PushDevice';
import type { TokenPayload } from '../../middlewares/authenticate';
import { currentCodeVersion } from '../club/club.service';

const repo = () => AppDataSource.getRepository(PushDevice);

// Chamado a cada abertura do app: cria o aparelho ou atualiza quem está usando.
export async function register(input: PushDeviceInput, auth: TokenPayload): Promise<void> {
  const existing = await repo().findOneBy({ token: input.token });
  const device = repo().merge(existing ?? repo().create({ token: input.token }), {
    platform: input.platform,
    role: auth.role,
    accessCodeVersion: auth.role === 'member' ? auth.codeVersion : null,
    leadershipUserId: auth.role === 'leadership' ? auth.sub : null,
  });
  // Força o UPDATE mesmo sem mudanças, para atualizar o last_seen_at.
  device.lastSeenAt = new Date();
  await repo().save(device);
}

export async function unregister(token: string): Promise<void> {
  await repo().delete({ token });
}

export async function removeTokens(tokens: string[]): Promise<void> {
  if (tokens.length > 0) await repo().delete({ token: In(tokens) });
}

// Direção sempre recebe; membros só se entraram com o código atual.
export async function activeTokens(): Promise<string[]> {
  const version = await currentCodeVersion();
  const devices = await repo()
    .createQueryBuilder('d')
    .select('d.token', 'token')
    .where("d.role = 'leadership'")
    .orWhere("d.role = 'member' AND d.access_code_version = :version", { version })
    .getRawMany<{ token: string }>();
  return devices.map((d) => d.token);
}
