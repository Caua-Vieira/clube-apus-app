import { AppDataSource } from '../../database/data-source';
import { ClubSettings } from '../../entities/ClubSettings';
import { HttpError } from '../../middlewares/errors';

const SETTINGS_ID = 1;

// The code version is checked on every member request; keep it in memory instead
// of hitting the database each time. It is refreshed whenever the code changes.
let cachedVersion: number | null = null;

async function findSettings(): Promise<ClubSettings | null> {
  return AppDataSource.getRepository(ClubSettings).findOneBy({ id: SETTINGS_ID });
}

export async function currentCodeVersion(): Promise<number> {
  if (cachedVersion === null) {
    const settings = await findSettings();
    cachedVersion = settings?.accessCodeVersion ?? 0;
  }
  return cachedVersion;
}

/** Checks the code typed by a parent. Returns the current version to embed in the token. */
export async function validateAccessCode(code: string): Promise<number> {
  const settings = await findSettings();
  if (!settings) {
    throw new HttpError(503, 'O clube ainda não definiu um código de acesso');
  }
  if (settings.accessCode !== code) {
    throw new HttpError(401, 'Código inválido. Confira com a direção do clube');
  }
  return settings.accessCodeVersion;
}

export async function getAccessCode(): Promise<{ code: string | null; updatedAt: Date | null }> {
  const settings = await findSettings();
  return { code: settings?.accessCode ?? null, updatedAt: settings?.updatedAt ?? null };
}

/** Sets or changes the code. Changing it revokes member sessions opened with the old one. */
export async function setAccessCode(code: string): Promise<void> {
  const repo = AppDataSource.getRepository(ClubSettings);
  const current = await findSettings();
  const settings = repo.create({
    id: SETTINGS_ID,
    accessCode: code,
    accessCodeVersion: (current?.accessCodeVersion ?? 0) + 1,
  });
  await repo.save(settings);
  cachedVersion = settings.accessCodeVersion;
}
