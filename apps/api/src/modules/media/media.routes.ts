import express, { Router } from 'express';
import { MediaUploadSchema, type MediaUploadInput } from '@apus/shared';
import { z } from 'zod';

import { anySession, leadershipOnly } from '../../middlewares/authenticate';
import { validateBody } from '../../middlewares/validate';
import * as media from './media.service';

export const mediaRoutes = Router();

// A foto chega em base64 no JSON, maior que o limite global de 1 MB. Por isso esta rota
// tem o próprio parser e é registrada antes do express.json global, no app.ts.
mediaRoutes.post(
  '/',
  express.json({ limit: '4mb' }),
  leadershipOnly,
  validateBody(MediaUploadSchema),
  async (req, res) => {
    res.status(201).json(await media.upload(req.body as MediaUploadInput));
  },
);

mediaRoutes.get('/:id', anySession, async (req, res) => {
  const found = await media.findWithData(z.uuid('Id inválido').parse(req.params.id));
  // O conteúdo de um id nunca muda: trocar a foto gera um id novo.
  res.set('Cache-Control', 'private, max-age=31536000, immutable');
  res.type(found.mimeType).send(found.data);
});
