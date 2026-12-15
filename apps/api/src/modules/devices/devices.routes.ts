import { Router } from 'express';
import {
  PushDeviceSchema,
  UnregisterDeviceSchema,
  type PushDeviceInput,
  type UnregisterDeviceInput,
} from '@apus/shared';

import { anySession } from '../../middlewares/authenticate';
import { validateBody } from '../../middlewares/validate';
import * as devices from './devices.service';

export const devicesRoutes = Router();

devicesRoutes.post('/', anySession, validateBody(PushDeviceSchema), async (req, res) => {
  await devices.register(req.body as PushDeviceInput, req.auth!);
  res.status(204).end();
});

// O token tem colchetes, então vai no corpo e não na URL.
devicesRoutes.post('/unregister', anySession, validateBody(UnregisterDeviceSchema), async (req, res) => {
  await devices.unregister((req.body as UnregisterDeviceInput).token);
  res.status(204).end();
});
