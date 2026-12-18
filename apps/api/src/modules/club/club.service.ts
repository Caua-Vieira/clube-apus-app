import { AppDataSource } from '../../database/data-source';
import { ClubSettings } from '../../entities/ClubSettings';
import { HttpError } from '../../middlewares/errors';

const SETTINGS_ID = 1;

// Cada público tem seu código e sua versão. A versão é lida em toda requisição de sessão por
// código; fica em memória para não consultar o banco toda vez e é atualizada quando o código muda.
export type CodeKind = 'guardians' | 'board';

const cachedVersions: Partial<Record<CodeKind, number>> = {};

async function findSettings(): Promise<ClubSettings | null> {
  return AppDataSource.getRepository(ClubSettings).findOneBy({ id: SETTINGS_ID });
}

export async function currentCodeVersion(kind: CodeKind): Promise<number> {
  let version = cachedVersions[kind];
  if (version === undefined) {
    const settings = await findSettings();
    version = (kind === 'guardians' ? settings?.accessCodeVersion : settings?.boardAccessCodeVersion) ?? 0;
    cachedVersions[kind] = version;
  }
  return version;
}

/** Descobre a que público o código pertence. Só um código válido por vez, então não há ambiguidade. */
export async function matchAccessCode(code: string): Promise<{ kind: CodeKind; version: number }> {
  const settings = await findSettings();
  if (!settings) {
    throw new HttpError(503, 'O clube ainda não definiu um código de acesso');
  }
  if (settings.accessCode === code) return { kind: 'guardians', version: settings.accessCodeVersion };
  if (settings.boardAccessCode && settings.boardAccessCode === code) {
    return { kind: 'board', version: settings.boardAccessCodeVersion };
  }
  throw new HttpError(401, 'Código inválido. Confira com a direção do clube');
}

export async function getAccessCode(kind: CodeKind): Promise<{ code: string | null; updatedAt: Date | null }> {
  const settings = await findSettings();
  const code = kind === 'guardians' ? settings?.accessCode : settings?.boardAccessCode;
  return { code: code ?? null, updatedAt: settings?.updatedAt ?? null };
}

export async function setAccessCode(kind: CodeKind, code: string): Promise<void> {
  const repo = AppDataSource.getRepository(ClubSettings);
  const current = await findSettings();

  // Códigos iguais não deixariam o app saber se quem entra é responsável ou diretoria.
  const other = kind === 'guardians' ? current?.boardAccessCode : current?.accessCode;
  if (other && other === code) {
    throw new HttpError(409, 'Esse código já é usado pelo outro público. Escolha um diferente');
  }

  const settings = current ?? repo.create({ id: SETTINGS_ID, accessCodeVersion: 0, boardAccessCodeVersion: 0, boardAccessCode: null });
  if (kind === 'guardians') {
    settings.accessCode = code;
    settings.accessCodeVersion = (current?.accessCodeVersion ?? 0) + 1;
  } else {
    settings.boardAccessCode = code;
    settings.boardAccessCodeVersion = (current?.boardAccessCodeVersion ?? 0) + 1;
  }
  await repo.save(settings);
  cachedVersions[kind] = kind === 'guardians' ? settings.accessCodeVersion : settings.boardAccessCodeVersion;
}
