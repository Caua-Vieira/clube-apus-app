/**
 * Cria (ou atualiza a senha de) um usuário da direção. Não existe tela de cadastro de propósito.
 *
 * Uso:
 *   npm run seed:direcao -w @apus/api -- --nome "Cauã" --email caua@exemplo.com --cargo "Diretor" --senha "..."
 */
import 'reflect-metadata';
import { parseArgs } from 'node:util';
import { z } from 'zod';

import { AppDataSource } from '../database/data-source';
import { UsuarioDirecao } from '../entities/UsuarioDirecao';
import { hashSenha } from '../modules/auth/auth.service';

const ArgsSchema = z.object({
  nome: z.string().min(2),
  email: z.email().transform((v) => v.trim().toLowerCase()),
  cargo: z.string().min(2),
  senha: z.string().min(8, 'A senha precisa ter pelo menos 8 caracteres'),
});

async function main() {
  const { values } = parseArgs({
    options: {
      nome: { type: 'string' },
      email: { type: 'string' },
      cargo: { type: 'string' },
      senha: { type: 'string' },
    },
  });
  const args = ArgsSchema.parse(values);

  await AppDataSource.initialize();
  const repo = AppDataSource.getRepository(UsuarioDirecao);

  const existente = await repo.findOneBy({ email: args.email });
  const usuario = repo.merge(existente ?? repo.create(), {
    nome: args.nome,
    email: args.email,
    cargo: args.cargo,
    senhaHash: await hashSenha(args.senha),
    ativo: true,
  });
  await repo.save(usuario);

  console.log(`${existente ? 'Atualizado' : 'Criado'}: ${usuario.nome} <${usuario.email}> (${usuario.cargo})`);
  await AppDataSource.destroy();
}

main().catch((erro) => {
  console.error(erro instanceof z.ZodError ? erro.issues : erro);
  process.exit(1);
});
