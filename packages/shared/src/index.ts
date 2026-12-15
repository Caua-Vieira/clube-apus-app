import { z } from 'zod';

// Mensagens padrão do Zod em português, no app e na API.
z.config(z.locales.ptBR());

export * from './auth';
export * from './events';
export * from './announcements';
export * from './club';
export * from './registration';
