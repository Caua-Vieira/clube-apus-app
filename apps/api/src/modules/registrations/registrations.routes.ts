import express, { Router } from 'express';
import { RegistrationInputSchema, RegistrationStatusSchema, type RegistrationStatus } from '@apus/shared';
import { z } from 'zod';

import { anySession, leadershipOnly } from '../../middlewares/authenticate';
import { validateBody } from '../../middlewares/validate';
import { buildRegistrationPdf } from './registrations.pdf';
import * as registrations from './registrations.service';

export const registrationsRoutes = Router();

const idParam = z.uuid('Id inválido');

// Responsáveis (código do clube) e direção enviam fichas.
// Limite próprio: o corpo carrega a imagem da assinatura.
registrationsRoutes.post('/', anySession, express.json({ limit: '400kb' }), validateBody(RegistrationInputSchema), async (req, res) => {
  res.status(201).json(await registrations.create(req.body));
});

// Daqui para baixo, só a direção (secretaria): são dados pessoais e de saúde.
registrationsRoutes.get('/', leadershipOnly, async (_req, res) => {
  res.json(await registrations.list());
});

registrationsRoutes.get('/:id/pdf', leadershipOnly, async (req, res) => {
  const registration = await registrations.findOrFail(idParam.parse(req.params.id));
  const safeName = registration.fullName.normalize('NFD').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="fichas-${safeName || 'desbravador'}.pdf"`);
  res.setHeader('Cache-Control', 'no-store');
  buildRegistrationPdf(registration).pipe(res);
});

registrationsRoutes.put('/:id/status', leadershipOnly, express.json(), validateBody(RegistrationStatusSchema), async (req, res) => {
  await registrations.setStatus(idParam.parse(req.params.id), (req.body as { status: RegistrationStatus }).status);
  res.status(204).end();
});

registrationsRoutes.delete('/:id', leadershipOnly, async (req, res) => {
  await registrations.remove(idParam.parse(req.params.id));
  res.status(204).end();
});
