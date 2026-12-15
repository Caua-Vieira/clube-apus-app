import { timingSafeEqual } from 'node:crypto';
import { Router, type RequestHandler } from 'express';

import { env } from '../../config/env';
import { HttpError } from '../../middlewares/errors';
import { sendEventReminders } from './reminders.service';

export const jobsRoutes = Router();

// O Render gratuito dorme, então um cron dentro da API não é confiável.
// Quem chama estas rotas é o GitHub Actions (.github/workflows/event-reminders.yml).
const cronOnly: RequestHandler = (req, _res, next) => {
  if (!env.CRON_SECRET) throw new HttpError(404, 'Rota não encontrada');

  const received = Buffer.from(req.header('x-cron-secret') ?? '');
  const expected = Buffer.from(env.CRON_SECRET);
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    throw new HttpError(401, 'Não autorizado');
  }
  next();
};

jobsRoutes.post('/event-reminders', cronOnly, async (_req, res) => {
  res.json(await sendEventReminders());
});
