import { Audience } from '@apus/shared';

// Textos do seletor "Para quem" nos formulários da direção.
const OPTION_LABEL: Record<Audience, string> = {
  all: 'Todos',
  board: 'Só diretoria',
  guardians: 'Só responsáveis',
};

export const AUDIENCE_OPTIONS = Audience.options.map((value) => ({ value, label: OPTION_LABEL[value] }));

/** Etiqueta mostrada à direção nas listas; "Todos" é o normal e não precisa aparecer. */
export function audienceTag(audience: Audience): string | null {
  return audience === 'all' ? null : OPTION_LABEL[audience];
}
