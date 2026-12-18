import { Router } from 'express';
import { EventInputSchema } from '@apus/shared';
import { z } from 'zod';

import { anySession, leadershipOnly, sessionRole } from '../../middlewares/authenticate';
import { validateBody } from '../../middlewares/validate';
import * as events from './events.service';

export const eventsRoutes = Router();

const idParam = z.uuid('Id inválido');

eventsRoutes.get('/', anySession, async (req, res) => {
  res.json(await events.listUpcoming(sessionRole(req)));
});

eventsRoutes.get('/:id', anySession, async (req, res) => {
  res.json(await events.findById(idParam.parse(req.params.id), sessionRole(req)));
});

eventsRoutes.post('/', leadershipOnly, validateBody(EventInputSchema), async (req, res) => {
  res.status(201).json(await events.create(req.body));
});

eventsRoutes.put('/:id', leadershipOnly, validateBody(EventInputSchema), async (req, res) => {
  res.json(await events.update(idParam.parse(req.params.id), req.body));
});

eventsRoutes.delete('/:id', leadershipOnly, async (req, res) => {
  await events.remove(idParam.parse(req.params.id));
  res.status(204).end();
});
