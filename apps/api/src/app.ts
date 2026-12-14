import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import { env } from './config/env';
import { rotaNaoEncontrada, tratarErros } from './middlewares/erros';
import { authRoutes } from './modules/auth/auth.routes';
import { avisosRoutes } from './modules/avisos/avisos.routes';
import { clubeRoutes } from './modules/clube/clube.routes';
import { eventosRoutes } from './modules/eventos/eventos.routes';

export function criarApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGINS.split(',')
        .map((o) => o.trim())
        .filter(Boolean),
    }),
  );
  app.use(express.json({ limit: '1mb' }));

  // Usado pelo Render para saber se a API está de pé.
  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use('/auth', authRoutes);
  app.use('/clube', clubeRoutes);
  app.use('/eventos', eventosRoutes);
  app.use('/avisos', avisosRoutes);

  app.use(rotaNaoEncontrada);
  app.use(tratarErros);

  return app;
}
