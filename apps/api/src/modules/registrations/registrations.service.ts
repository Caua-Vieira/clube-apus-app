import { createHmac } from 'node:crypto';
import type {
  RegistrationDetail,
  RegistrationInput,
  RegistrationStatus,
  RegistrationSummary,
  RegistrationValues,
} from '@apus/shared';
import { sanitizeRegistration } from '@apus/shared';
import { In } from 'typeorm';

import { env } from '../../config/env';
import { AppDataSource } from '../../database/data-source';
import { Registration } from '../../entities/Registration';
import { RegistrationReceipt } from '../../entities/RegistrationReceipt';
import { HttpError } from '../../middlewares/errors';

const repo = () => AppDataSource.getRepository(Registration);
const receipts = () => AppDataSource.getRepository(RegistrationReceipt);

const str = (values: RegistrationValues, key: string) => (typeof values[key] === 'string' ? (values[key] as string) : '');

const formatDate = (date: Date) => date.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });

// A ficha vale por ano civil, no horário de Brasília.
function currentYear(): number {
  return Number(new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }).slice(0, 4));
}

// Nome sem acento, caixa ou espaço sobrando: "João  Pedro" e "joao pedro" são a mesma pessoa.
function normalizeName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

// Hash com segredo do servidor: o banco não guarda nome nem data, e ninguém consegue
// descobrir quem enviou ficha testando nomes. Trocar o JWT_SECRET zera os bloqueios.
export function identityHash(fullName: string, birthDate: string, year = currentYear()): string {
  return createHmac('sha256', env.JWT_SECRET).update(`ficha|${year}|${normalizeName(fullName)}|${birthDate}`).digest('hex');
}

function toSummary(r: Registration, allowed: Set<string>): RegistrationSummary {
  return {
    id: r.id,
    fullName: r.fullName,
    role: str(r.values, 'role'),
    birthDate: str(r.values, 'birthDate'),
    guardianName: str(r.values, 'guardianName'),
    status: r.status,
    createdAt: r.createdAt.toISOString(),
    enteredAt: r.enteredAt?.toISOString() ?? null,
    resubmitAllowed: !!r.identityHash && allowed.has(r.identityHash),
  };
}

export async function create(input: RegistrationInput): Promise<Registration> {
  const values = sanitizeRegistration(input.values);
  const fullName = str(values, 'fullName');
  const hash = identityHash(fullName, str(values, 'birthDate'));
  const alreadySent = () => new HttpError(409, `A ficha de ${fullName} já foi recebida este ano. Para corrigir algo, fale com a direção.`);

  try {
    return await AppDataSource.transaction(async (manager) => {
      const receipt = await manager.findOneBy(RegistrationReceipt, { identityHash: hash });
      if (receipt && !receipt.allowResubmit) {
        throw new HttpError(409, `A ficha de ${fullName} já foi recebida em ${formatDate(receipt.createdAt)}. Para corrigir algo, fale com a direção.`);
      }

      if (receipt) {
        // Reenvio liberado: a ficha nova substitui a antiga e o bloqueio volta.
        await manager.delete(Registration, { identityHash: hash });
        receipt.allowResubmit = false;
        await manager.save(receipt);
      } else {
        await manager.save(manager.create(RegistrationReceipt, { identityHash: hash, year: currentYear() }));
      }

      return manager.save(manager.create(Registration, { fullName, values, signature: input.signature, identityHash: hash }));
    });
  } catch (e) {
    // Dois envios ao mesmo tempo: o segundo bate no índice único do comprovante.
    if (typeof e === 'object' && e !== null && (e as { code?: string }).code === '23505') throw alreadySent();
    throw e;
  }
}

export async function list(): Promise<RegistrationSummary[]> {
  const rows = await repo().find({
    select: { id: true, fullName: true, values: true, status: true, enteredAt: true, createdAt: true, identityHash: true },
  });
  const hashes = rows.map((r) => r.identityHash).filter((h): h is string => !!h);
  const allowed = new Set(
    hashes.length ? (await receipts().find({ where: { identityHash: In(hashes), allowResubmit: true } })).map((r) => r.identityHash) : [],
  );
  // Pendentes primeiro; dentro de cada grupo, as mais recentes no topo.
  return rows
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
      return b.createdAt.getTime() - a.createdAt.getTime();
    })
    .map((r) => toSummary(r, allowed));
}

export async function findOrFail(id: string): Promise<Registration> {
  const row = await repo().findOneBy({ id });
  if (!row) throw new HttpError(404, 'Ficha não encontrada');
  return row;
}

export async function detail(id: string): Promise<RegistrationDetail> {
  const row = await findOrFail(id);
  const allowed = new Set(row.identityHash ? (await receipts().findBy({ identityHash: row.identityHash, allowResubmit: true })).map((r) => r.identityHash) : []);
  return { ...toSummary(row, allowed), values: row.values };
}

// Libera o reenvio por nome e data de nascimento, então funciona mesmo depois de a ficha ter sido apagada.
export async function allowResubmit(fullName: string, birthDate: string): Promise<void> {
  const receipt = await receipts().findOneBy({ identityHash: identityHash(fullName, birthDate) });
  if (!receipt) throw new HttpError(404, 'Nenhuma ficha deste ano encontrada para esse nome e data de nascimento.');
  receipt.allowResubmit = true;
  await receipts().save(receipt);
}

export async function setStatus(id: string, status: RegistrationStatus): Promise<void> {
  const row = await findOrFail(id);
  row.status = status;
  row.enteredAt = status === 'entered' ? new Date() : null;
  await repo().save(row);
}

// Apaga só os dados. O comprovante (hash) fica, para o mesmo desbravador não enviar de novo no ano.
export async function remove(id: string): Promise<void> {
  const result = await repo().delete({ id });
  if (!result.affected) throw new HttpError(404, 'Ficha não encontrada');
}
