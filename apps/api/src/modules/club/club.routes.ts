import { Router } from 'express';
import { AboutInputSchema, AccessCodeSchema, type AboutInput, type AccessCodeInput } from '@apus/shared';

import { anySession, leadershipOnly } from '../../middlewares/authenticate';
import { validateBody } from '../../middlewares/validate';
import { getAccessCode, setAccessCode } from './club.service';
import { getAbout, updateAbout } from './profile.service';

export const clubRoutes = Router();

clubRoutes.get('/access-code', leadershipOnly, async (_req, res) => {
  res.json(await getAccessCode());
});

clubRoutes.put('/access-code', leadershipOnly, validateBody(AccessCodeSchema), async (req, res) => {
  const { code } = req.body as AccessCodeInput;
  await setAccessCode(code);
  res.status(204).end();
});

clubRoutes.get('/about', anySession, async (_req, res) => {
  res.json(await getAbout());
});

clubRoutes.put('/about', leadershipOnly, validateBody(AboutInputSchema), async (req, res) => {
  res.json(await updateAbout(req.body as AboutInput));
});
