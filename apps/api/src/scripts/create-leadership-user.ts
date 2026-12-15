/**
 * Creates a leadership user (or resets their password). There is intentionally no sign-up screen.
 *
 * Usage:
 *   npm run seed:leadership -w @apus/api -- --name "Cauã" --email you@example.com --position "Diretor" --password "..."
 */
import 'reflect-metadata';
import { parseArgs } from 'node:util';
import { z } from 'zod';

import { AppDataSource } from '../database/data-source';
import { LeadershipUser } from '../entities/LeadershipUser';
import { hashPassword } from '../modules/auth/auth.service';

const ArgsSchema = z.object({
  name: z.string().min(2),
  email: z.email().transform((v) => v.trim().toLowerCase()),
  position: z.string().min(2),
  password: z.string().min(8, 'A senha precisa ter pelo menos 8 caracteres'),
});

async function main() {
  const { values } = parseArgs({
    options: {
      name: { type: 'string' },
      email: { type: 'string' },
      position: { type: 'string' },
      password: { type: 'string' },
    },
  });
  const args = ArgsSchema.parse(values);

  await AppDataSource.initialize();
  const repo = AppDataSource.getRepository(LeadershipUser);

  const existing = await repo.findOneBy({ email: args.email });
  const user = repo.merge(existing ?? repo.create(), {
    name: args.name,
    email: args.email,
    position: args.position,
    passwordHash: await hashPassword(args.password),
    active: true,
  });
  await repo.save(user);

  console.log(`${existing ? 'Updated' : 'Created'}: ${user.name} <${user.email}> (${user.position})`);
  await AppDataSource.destroy();
}

main().catch((error) => {
  console.error(error instanceof z.ZodError ? error.issues : error);
  process.exit(1);
});
