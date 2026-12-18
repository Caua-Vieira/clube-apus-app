// Uso: npm run club:set-code -w @apus/api -- APUS2027          (código dos responsáveis)
//      npm run club:set-code -w @apus/api -- DIRETORIA27 board  (código da diretoria)
import 'reflect-metadata';
import { AccessCodeSchema } from '@apus/shared';

import { AppDataSource } from '../database/data-source';
import { setAccessCode } from '../modules/club/club.service';

async function main() {
  const { code } = AccessCodeSchema.parse({ code: process.argv[2] ?? '' });
  await AppDataSource.initialize();
  const kind = process.argv[3] === 'board' ? 'board' : 'guardians';
  await setAccessCode(kind, code);
  console.log(`Código ${kind === 'board' ? 'da diretoria' : 'dos responsáveis'} definido: ${code}`);
  await AppDataSource.destroy();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
