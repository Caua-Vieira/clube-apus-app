import 'dotenv/config';
import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3333),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL é obrigatória'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET precisa ter pelo menos 32 caracteres'),
  CORS_ORIGINS: z.string().default(''),
  // Opcional: só necessário se a segurança reforçada de push estiver ligada no painel do Expo.
  EXPO_ACCESS_TOKEN: z.string().optional().transform((v) => v || undefined),
  // Protege as rotas chamadas pelo agendador (GitHub Actions). Sem ele, as rotas ficam desligadas.
  CRON_SECRET: z
    .string()
    .optional()
    .transform((v) => v || undefined)
    .pipe(z.string().min(32, 'CRON_SECRET precisa ter pelo menos 32 caracteres').optional()),
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Variáveis de ambiente inválidas:');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = parsed.data;
