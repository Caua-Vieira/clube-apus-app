import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import { env } from './config/env';
import { errorHandler, notFound } from './middlewares/errors';
import { announcementsRoutes } from './modules/announcements/announcements.routes';
import { authRoutes } from './modules/auth/auth.routes';
import { clubRoutes } from './modules/club/club.routes';
import { contactsRoutes } from './modules/contacts/contacts.routes';
import { eventsRoutes } from './modules/events/events.routes';
import { attachmentsRoutes } from './modules/attachments/attachments.routes';
import { mediaRoutes } from './modules/media/media.routes';
import { registrationsRoutes } from './modules/registrations/registrations.routes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGINS.split(',')
        .map((o) => o.trim())
        .filter(Boolean),
    }),
  );
  // Antes do parser global: o upload de foto tem limite próprio, maior.
  app.use('/media', mediaRoutes);
  app.use('/attachments', attachmentsRoutes);
  app.use('/registrations', registrationsRoutes);
  app.use(express.json({ limit: '1mb' }));

  // Usado pelo Render para saber se a API está de pé.
  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use('/auth', authRoutes);
  app.use('/club', clubRoutes);
  app.use('/events', eventsRoutes);
  app.use('/announcements', announcementsRoutes);
  app.use('/contacts', contactsRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
