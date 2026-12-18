import { Router } from 'express';
import { AboutInputSchema, AccessCodeSchema, type AboutInput, type AccessCodeInput } from '@apus/shared';

import { anySession, leadershipOnly } from '../../middlewares/authenticate';
import { validateBody } from '../../middlewares/validate';
import { getAccessCode, setAccessCode } from './club.service';
import { getAbout, updateAbout } from './profile.service';

export const clubRoutes = Router();

// /access-code é o código dos responsáveis (nome antigo mantido); /board-access-code é o da diretoria.
clubRoutes.get('/access-code', leadershipOnly, async (_req, res) => {
  res.json(await getAccessCode('guardians'));
});

clubRoutes.put('/access-code', leadershipOnly, validateBody(AccessCodeSchema), async (req, res) => {
  const { code } = req.body as AccessCodeInput;
  await setAccessCode('guardians', code);
  res.status(204).end();
});

clubRoutes.get('/board-access-code', leadershipOnly, async (_req, res) => {
  res.json(await getAccessCode('board'));
});

clubRoutes.put('/board-access-code', leadershipOnly, validateBody(AccessCodeSchema), async (req, res) => {
  const { code } = req.body as AccessCodeInput;
  await setAccessCode('board', code);
  res.status(204).end();
});

clubRoutes.get('/about', anySession, async (_req, res) => {
  res.json(await getAbout());
});

clubRoutes.put('/about', leadershipOnly, validateBody(AboutInputSchema), async (req, res) => {
  res.json(await updateAbout(req.body as AboutInput));
});
