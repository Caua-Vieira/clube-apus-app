/**
 * Define o código de acesso inicial do clube (depois, a direção pode trocar pelo app).
 *
 * Uso:
 *   npm run codigo:definir -w @apus/api -- APUS2027
 */
import 'reflect-metadata';
import { EntradaCodigoSchema } from '@apus/shared';

import { AppDataSource } from '../database/data-source';
import { definirCodigo } from '../modules/clube/clube.service';

async function main() {
  const { codigo } = EntradaCodigoSchema.parse({ codigo: process.argv[2] ?? '' });
  await AppDataSource.initialize();
  await definirCodigo(codigo);
  console.log(`Código do clube definido: ${codigo}`);
  await AppDataSource.destroy();
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
