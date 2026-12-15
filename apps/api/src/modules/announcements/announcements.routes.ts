import { Router } from 'express';
import { AnnouncementInputSchema } from '@apus/shared';
import { z } from 'zod';

import { anySession, leadershipOnly } from '../../middlewares/authenticate';
import { validateBody } from '../../middlewares/validate';
import * as announcements from './announcements.service';

export const announcementsRoutes = Router();

announcementsRoutes.get('/', anySession, async (_req, res) => {
  res.json(await announcements.list());
});

announcementsRoutes.post('/', leadershipOnly, validateBody(AnnouncementInputSchema), async (req, res) => {
  const auth = req.auth;
  if (auth?.role !== 'leadership') throw new Error('Expected a leadership session');
  res.status(201).json(await announcements.create(req.body, auth.sub));
});

announcementsRoutes.delete('/:id', leadershipOnly, async (req, res) => {
  await announcements.remove(z.uuid('Id inválido').parse(req.params.id));
  res.status(204).end();
});
