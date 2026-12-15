import type { KeyboardTypeOptions } from 'react-native';
import { detailKey, type FormField, type RegistrationValues } from '@apus/shared';

import { ChoiceChips, Field, MultiChips } from '@/components/ui';
import { maskDate } from '@/lib/dates';
import { maskCep, maskCpf } from '@/lib/masks';
import { maskPhone } from '@/lib/whatsapp';

const KEYBOARD: Partial<Record<FormField['kind'], KeyboardTypeOptions>> = {
  date: 'number-pad',
  phone: 'phone-pad',
  cpf: 'number-pad',
  cep: 'number-pad',
  email: 'email-address',
};

const MASK: Partial<Record<FormField['kind'], (text: string) => string>> = {
  date: maskDate,
  phone: maskPhone,
  cpf: maskCpf,
  cep: maskCep,
};

const PLACEHOLDER: Partial<Record<FormField['kind'], string>> = {
  date: 'DD/MM/AAAA',
  phone: '(15) 99999-8888',
  cpf: '000.000.000-00',
  cep: '00000-000',
};

// Desenha um campo da ficha conforme o tipo descrito em @apus/shared.
export function RegistrationField({
  field,
  values,
  errors,
  onChange,
}: {
  field: FormField;
  values: RegistrationValues;
  errors: Record<string, string>;
  onChange: (key: string, value: string | string[]) => void;
}) {
  const value = values[field.key];
  const text = typeof value === 'string' ? value : '';
  const label = field.required ? `${field.label} *` : field.label;

  switch (field.kind) {
    case 'single':
      return (
        <ChoiceChips
          label={label}
          options={(field.options ?? []).map((o) => ({ value: o, label: o }))}
          value={text}
          onChange={(v) => onChange(field.key, v === text && !field.required ? '' : v)}
          error={errors[field.key]}
        />
      );

    case 'yesno': {
      const detail = detailKey(field.key);
      const detailText = typeof values[detail] === 'string' ? (values[detail] as string) : '';
      return (
        <>
          <ChoiceChips
            label={label}
            options={[
              { value: 'Não', label: 'Não' },
              { value: 'Sim', label: 'Sim' },
            ]}
            value={text}
            onChange={(v) => onChange(field.key, v)}
            error={errors[field.key]}
          />
          {text === 'Sim' && (
            <Field
              tone="onLight"
              label={`${field.detailLabel ?? 'Qual?'}${field.detailOptional ? '' : ' *'}`}
              value={detailText}
              onChangeText={(t) => onChange(detail, t)}
              error={errors[detail]}
              maxLength={300}
            />
          )}
        </>
      );
    }

    case 'multi':
      return (
        <MultiChips
          label={label}
          options={field.options ?? []}
          value={Array.isArray(value) ? value : []}
          onChange={(v) => onChange(field.key, v)}
          error={errors[field.key]}
        />
      );

    default: {
      const mask = MASK[field.kind];
      return (
        <Field
          tone="onLight"
          label={label}
          value={text}
          onChangeText={(t) => onChange(field.key, mask ? mask(t) : t)}
          error={errors[field.key]}
          placeholder={field.placeholder ?? PLACEHOLDER[field.kind]}
          keyboardType={KEYBOARD[field.kind]}
          autoCapitalize={field.kind === 'email' ? 'none' : field.kind === 'text' ? 'words' : 'sentences'}
          autoCorrect={field.kind === 'email' ? false : undefined}
          multiline={field.kind === 'longtext'}
          maxLength={field.kind === 'longtext' ? 400 : 120}
        />
      );
    }
  }
}
