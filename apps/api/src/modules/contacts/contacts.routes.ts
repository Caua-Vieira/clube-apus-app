import { Router } from 'express';
import { ContactInputSchema, ParentsGroupSchema, type ParentsGroupInput } from '@apus/shared';
import { z } from 'zod';

import { anySession, leadershipOnly } from '../../middlewares/authenticate';
import { validateBody } from '../../middlewares/validate';
import { setParentsGroupUrl } from '../club/profile.service';
import * as contacts from './contacts.service';

export const contactsRoutes = Router();

const idParam = z.uuid('Id inválido');
const MoveSchema = z.object({ direction: z.enum(['up', 'down']) });

contactsRoutes.get('/', anySession, async (_req, res) => {
  res.json(await contacts.list());
});

contactsRoutes.put('/parents-group', leadershipOnly, validateBody(ParentsGroupSchema), async (req, res) => {
  await setParentsGroupUrl((req.body as ParentsGroupInput).url || null);
  res.status(204).end();
});

contactsRoutes.get('/:id', leadershipOnly, async (req, res) => {
  res.json(await contacts.findById(idParam.parse(req.params.id)));
});

contactsRoutes.post('/', leadershipOnly, validateBody(ContactInputSchema), async (req, res) => {
  res.status(201).json(await contacts.create(req.body));
});

contactsRoutes.put('/:id', leadershipOnly, validateBody(ContactInputSchema), async (req, res) => {
  res.json(await contacts.update(idParam.parse(req.params.id), req.body));
});

contactsRoutes.post('/:id/move', leadershipOnly, validateBody(MoveSchema), async (req, res) => {
  await contacts.move(idParam.parse(req.params.id), (req.body as z.infer<typeof MoveSchema>).direction);
  res.status(204).end();
});

contactsRoutes.delete('/:id', leadershipOnly, async (req, res) => {
  await contacts.remove(idParam.parse(req.params.id));
  res.status(204).end();
});
