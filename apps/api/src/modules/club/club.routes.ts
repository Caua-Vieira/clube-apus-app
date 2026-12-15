import { Router } from 'express';
import { AccessCodeSchema, type AccessCodeInput } from '@apus/shared';

import { leadershipOnly } from '../../middlewares/authenticate';
import { validateBody } from '../../middlewares/validate';
import { getAccessCode, setAccessCode } from './club.service';

export const clubRoutes = Router();

// Leadership sees the current code so they can share it with parents.
clubRoutes.get('/access-code', leadershipOnly, async (_req, res) => {
  res.json(await getAccessCode());
});

clubRoutes.put('/access-code', leadershipOnly, validateBody(AccessCodeSchema), async (req, res) => {
  const { code } = req.body as AccessCodeInput;
  await setAccessCode(code);
  res.status(204).end();
});
