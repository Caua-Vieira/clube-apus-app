import { z } from 'zod';

// Aceita o número como a pessoa digita ("(15) 99999-8888") e guarda só os dígitos, com o 55 do Brasil.
export const WhatsappSchema = z
  .string()
  .transform((v) => v.replace(/\D/g, ''))
  .transform((digits) => (digits.length === 10 || digits.length === 11 ? `55${digits}` : digits))
  .refine((digits) => /^55\d{10,11}$/.test(digits), 'Informe o número com DDD, ex.: (15) 99999-8888');

export const ContactInputSchema = z.object({
  name: z.string().trim().min(2, 'Informe o nome').max(60),
  position: z.string().trim().min(2, 'Informe o cargo').max(60),
  whatsapp: WhatsappSchema,
  photoId: z.uuid().nullable().default(null),
});
export type ContactInput = z.input<typeof ContactInputSchema>;

export interface Contact {
  id: string;
  name: string;
  position: string;
  whatsapp: string;
  photoId: string | null;
}

export const ParentsGroupSchema = z.object({
  url: z
    .string()
    .trim()
    .refine((v) => v === '' || /^https:\/\/chat\.whatsapp\.com\/\S+$/.test(v), {
      message: 'Use o link de convite do grupo (https://chat.whatsapp.com/...)',
    }),
});
export type ParentsGroupInput = z.infer<typeof ParentsGroupSchema>;

export interface ContactsResponse {
  parentsGroupUrl: string | null;
  contacts: Contact[];
}

export const MAX_ABOUT_PHOTOS = 6;

export const AboutInputSchema = z.object({
  foundedYear: z
    .number()
    .int()
    .min(1950, 'Ano inválido')
    .max(new Date().getFullYear(), 'Ano inválido')
    .nullable(),
  history: z.string().trim().max(4000),
  lastYear: z.string().trim().max(4000),
  photoIds: z.array(z.uuid()).max(MAX_ABOUT_PHOTOS, `No máximo ${MAX_ABOUT_PHOTOS} fotos`),
});
export type AboutInput = z.infer<typeof AboutInputSchema>;
export type About = AboutInput;

export const MediaUploadSchema = z.object({
  mimeType: z.enum(['image/jpeg', 'image/png']),
  // ~2 MB de imagem; o app já reduz a foto antes de enviar.
  base64: z.string().min(1).max(2_800_000, 'Imagem grande demais'),
});
export type MediaUploadInput = z.infer<typeof MediaUploadSchema>;

export interface MediaUploaded {
  id: string;
}
