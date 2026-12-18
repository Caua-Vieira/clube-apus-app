import { Router } from 'express';
import { AnnouncementInputSchema } from '@apus/shared';
import { z } from 'zod';

import { anySession, leadershipOnly, sessionRole } from '../../middlewares/authenticate';
import { validateBody } from '../../middlewares/validate';
import * as announcements from './announcements.service';

export const announcementsRoutes = Router();

const idParam = z.uuid('Id inválido');

announcementsRoutes.get('/', anySession, async (req, res) => {
  res.json(await announcements.list(sessionRole(req)));
});

announcementsRoutes.get('/:id', anySession, async (req, res) => {
  res.json(await announcements.findById(idParam.parse(req.params.id), sessionRole(req)));
});

announcementsRoutes.post('/', leadershipOnly, validateBody(AnnouncementInputSchema), async (req, res) => {
  const auth = req.auth;
  if (auth?.role !== 'leadership') throw new Error('Sessão da direção esperada');
  res.status(201).json(await announcements.create(req.body, auth.sub));
});

announcementsRoutes.put('/:id', leadershipOnly, validateBody(AnnouncementInputSchema), async (req, res) => {
  res.json(await announcements.update(idParam.parse(req.params.id), req.body));
});

announcementsRoutes.delete('/:id', leadershipOnly, async (req, res) => {
  await announcements.remove(idParam.parse(req.params.id));
  res.status(204).end();
});
