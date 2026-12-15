import { z } from 'zod';

export const DevicePlatform = z.enum(['ios', 'android']);
export type DevicePlatform = z.infer<typeof DevicePlatform>;

export const PushDeviceSchema = z.object({
  token: z
    .string()
    .trim()
    .regex(/^Expo(nent)?PushToken\[.+\]$/, 'Token de notificação inválido'),
  platform: DevicePlatform,
});
export type PushDeviceInput = z.infer<typeof PushDeviceSchema>;

export const UnregisterDeviceSchema = PushDeviceSchema.pick({ token: true });
export type UnregisterDeviceInput = z.infer<typeof UnregisterDeviceSchema>;

// O que vai em `data` na notificação, para o app saber qual tela abrir ao tocar.
export type PushData = { kind: 'event'; eventId: string } | { kind: 'announcement'; announcementId: string };
