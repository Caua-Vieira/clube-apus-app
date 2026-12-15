/**
 * Sets the club's initial access code (leadership can change it later in the app).
 *
 * Usage:
 *   npm run club:set-code -w @apus/api -- APUS2027
 */
import 'reflect-metadata';
import { AccessCodeSchema } from '@apus/shared';

import { AppDataSource } from '../database/data-source';
import { setAccessCode } from '../modules/club/club.service';

async function main() {
  const { code } = AccessCodeSchema.parse({ code: process.argv[2] ?? '' });
  await AppDataSource.initialize();
  await setAccessCode(code);
  console.log(`Club access code set: ${code}`);
  await AppDataSource.destroy();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
