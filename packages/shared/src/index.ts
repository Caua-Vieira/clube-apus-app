import { z } from 'zod';

// Default Zod messages in Portuguese, for both the app and the API.
z.config(z.locales.ptBR());

export * from './auth';
export * from './events';
export * from './announcements';
