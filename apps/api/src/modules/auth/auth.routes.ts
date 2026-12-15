import { Router } from 'express';
import {
  AccessCodeSchema,
  LeadershipLoginSchema,
  type AccessCodeInput,
  type LeadershipLoginInput,
} from '@apus/shared';

import { validateBody } from '../../middlewares/validate';
import { loginLeadership, loginWithCode } from './auth.service';

export const authRoutes = Router();

authRoutes.post('/leadership', validateBody(LeadershipLoginSchema), async (req, res) => {
  const { email, password } = req.body as LeadershipLoginInput;
  res.json(await loginLeadership(email, password));
});

authRoutes.post('/code', validateBody(AccessCodeSchema), async (req, res) => {
  const { code } = req.body as AccessCodeInput;
  res.json(await loginWithCode(code));
});
