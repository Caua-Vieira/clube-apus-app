import express, { Router } from 'express';
import { AttachmentUploadSchema, type AttachmentUploadInput } from '@apus/shared';
import { z } from 'zod';

import { anySession, leadershipOnly, sessionRole } from '../../middlewares/authenticate';
import { validateBody } from '../../middlewares/validate';
import * as attachments from './attachments.service';

export const attachmentsRoutes = Router();

const idParam = z.uuid('Id inválido');

// O arquivo chega em base64 no JSON, maior que o limite global de 1 MB. Por isso esta rota
// tem o próprio parser e é registrada antes do express.json global, no app.ts.
attachmentsRoutes.post('/', leadershipOnly, express.json({ limit: '5mb' }), validateBody(AttachmentUploadSchema), async (req, res) => {
  res.status(201).json(await attachments.upload(req.body as AttachmentUploadInput));
});

attachmentsRoutes.get('/:id', anySession, async (req, res) => {
  const file = await attachments.findWithData(idParam.parse(req.params.id), sessionRole(req));
  // O conteúdo de um id nunca muda: trocar o arquivo gera um id novo.
  res.set('Cache-Control', 'private, max-age=31536000, immutable');
  res.set('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(file.name)}`);
  res.type(file.mimeType).send(file.data);
});

attachmentsRoutes.delete('/:id', leadershipOnly, async (req, res) => {
  await attachments.remove(idParam.parse(req.params.id));
  res.status(204).end();
});
