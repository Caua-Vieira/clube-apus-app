/**
 * Static club data used by the Contact and About screens.
 * WhatsApp numbers are intentionally empty: fill them in before publishing
 * (international format, digits only, e.g. 5515999998888).
 */
export const CONTACTS = {
  parentsGroup: '', // group invite link, e.g. https://chat.whatsapp.com/...
  leadership: [
    { name: 'Cauã', position: 'Diretor', whatsapp: '' },
    { name: 'Mateus', position: 'Diretor associado', whatsapp: '' },
    { name: 'Francine', position: 'Diretora associada', whatsapp: '' },
    { name: 'Andreza', position: 'Secretária', whatsapp: '' },
  ],
} as const;
