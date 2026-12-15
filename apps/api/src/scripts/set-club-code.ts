// Uso: npm run club:set-code -w @apus/api -- APUS2027
import 'reflect-metadata';
import { AccessCodeSchema } from '@apus/shared';

import { AppDataSource } from '../database/data-source';
import { setAccessCode } from '../modules/club/club.service';

async function main() {
  const { code } = AccessCodeSchema.parse({ code: process.argv[2] ?? '' });
  await AppDataSource.initialize();
  await setAccessCode(code);
  console.log(`Código do clube definido: ${code}`);
  await AppDataSource.destroy();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
