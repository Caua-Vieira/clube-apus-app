import { z } from 'zod';

// As duas fichas (cadastro e médica) são descritas aqui, em dados.
// O app desenha o formulário, a API valida e o PDF é montado a partir desta mesma lista.

export type FieldKind = 'text' | 'longtext' | 'date' | 'phone' | 'email' | 'cpf' | 'cep' | 'single' | 'multi' | 'yesno';

export interface FormField {
  key: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  // single e multi
  options?: string[];
  // yesno: pergunta do detalhe que aparece quando a resposta é "Sim"
  detailLabel?: string;
  // yesno: o detalhe pode ficar em branco (ex.: não toma remédio)
  detailOptional?: boolean;
  placeholder?: string;
}

export interface FormSection {
  title: string;
  fields: FormField[];
}

export interface FormStep {
  id: 'registration' | 'health';
  title: string;
  sections: FormSection[];
}

const SIM_NAO = ['Sim', 'Não'];
const EDUCATION_LEVELS = [
  'Educação Infantil',
  'Ensino Fundamental',
  'Ensino Médio',
  'Ensino Técnico',
  'Ensino Superior',
  'Pós Graduação',
  'Mestrado',
  'MBA',
  'Doutorado',
];
const KNOWLEDGE_AREAS = [
  'Ciências Agrárias',
  'Ciências Biológicas',
  'Ciências da Saúde',
  'Ciências Exatas',
  'Ciências Humanas',
  'Ciências Sociais',
  'Curso Técnico',
  'Engenharia',
  'Linguística, Letras e Artes',
  'Nível Escolar',
  'Tecnologia',
];
const HEALTH_PROFESSIONS = ['Dentista', 'Enfermeiro', 'Fisioterapeuta', 'Médico', 'Psicólogo', 'Socorrista', 'Técnico de Enfermagem'];
const SHIRT_SIZES = ['4', '6', '8', '10', '12', '14', '16', 'PP', 'P', 'M', 'G', 'GG', 'XG'];
const DISEASES = [
  'Catapora',
  'Meningite',
  'Hepatite',
  'Dengue',
  'Pneumonia',
  'Malária',
  'Febre Amarela',
  'H1N1',
  'Covid-19',
  'Varíola',
  'Cólera',
  'Rubéola',
  'Sarampo',
  'Tétano',
  'Bronquite',
  'Coqueluche',
  'Difteria',
  'Caxumba',
  'Rinite',
  'Transfusão de sangue',
  'Alergia na pele',
  'Alergia alimentar',
  'Alergia a medicamento',
];
const DISABILITIES = ['Física', 'Visual', 'Auditiva', 'Fala', 'Intelectual', 'Psíquica', 'Autismo'];

export const REGISTRATION_STEPS: FormStep[] = [
  {
    id: 'registration',
    title: 'Ficha de Cadastro',
    sections: [
      {
        title: 'Dados pessoais',
        fields: [
          { key: 'fullName', label: 'Nome completo', kind: 'text', required: true },
          { key: 'role', label: 'Função', kind: 'text', required: true, placeholder: 'Ex.: Desbravador' },
          { key: 'sex', label: 'Sexo', kind: 'single', required: true, options: ['Feminino', 'Masculino'] },
          { key: 'birthDate', label: 'Data de nascimento', kind: 'date', required: true },
          { key: 'maritalStatus', label: 'Estado civil', kind: 'text' },
          { key: 'phone', label: 'Telefone', kind: 'phone' },
          { key: 'mobile', label: 'Celular', kind: 'phone' },
          { key: 'email', label: 'E-mail', kind: 'email' },
          { key: 'baptized', label: 'Batizado (IASD)', kind: 'single', required: true, options: SIM_NAO },
          { key: 'rg', label: 'RG', kind: 'text' },
          { key: 'rgIssuer', label: 'Órgão expedidor', kind: 'text' },
          { key: 'shirtSize', label: 'Tamanho da camiseta', kind: 'single', options: SHIRT_SIZES },
          { key: 'cpf', label: 'CPF', kind: 'cpf' },
          { key: 'birthCertificate', label: 'Certidão de nascimento', kind: 'text' },
          { key: 'guardianCpf', label: 'Se não tiver CPF próprio, CPF de um dos responsáveis', kind: 'cpf' },
        ],
      },
      {
        title: 'Endereço',
        fields: [
          { key: 'address', label: 'Endereço', kind: 'text', required: true },
          { key: 'addressNumber', label: 'Número', kind: 'text', required: true },
          { key: 'district', label: 'Bairro', kind: 'text', required: true },
          { key: 'cep', label: 'CEP', kind: 'cep', required: true },
          { key: 'complement', label: 'Complemento', kind: 'text' },
          { key: 'city', label: 'Cidade', kind: 'text', required: true },
          { key: 'state', label: 'Estado', kind: 'text', required: true, placeholder: 'SP' },
        ],
      },
      {
        title: 'Escolaridade',
        fields: [
          { key: 'educationLevel', label: 'Nível de escolaridade', kind: 'single', options: EDUCATION_LEVELS },
          { key: 'educationStatus', label: 'Status de escolaridade', kind: 'single', options: ['Completo', 'Cursando', 'Incompleto'] },
          { key: 'knowledgeArea', label: 'Área de conhecimento', kind: 'single', options: KNOWLEDGE_AREAS },
          { key: 'courseName', label: 'Nome do curso', kind: 'text' },
          { key: 'institution', label: 'Instituição de ensino', kind: 'text' },
        ],
      },
      {
        title: 'Profissional de saúde',
        fields: [
          { key: 'healthProfessional', label: 'Profissional de saúde', kind: 'single', options: ['Não', 'Sim'] },
          { key: 'healthProfession', label: 'Profissão', kind: 'single', options: HEALTH_PROFESSIONS },
          { key: 'healthDocument', label: 'Número do documento e órgão expedidor', kind: 'text' },
        ],
      },
      {
        title: 'Família',
        fields: [
          { key: 'fatherName', label: 'Nome do pai', kind: 'text' },
          { key: 'fatherEmail', label: 'E-mail do pai', kind: 'email' },
          { key: 'fatherPhone', label: 'Tel/Cel do pai', kind: 'phone' },
          { key: 'motherName', label: 'Nome da mãe', kind: 'text' },
          { key: 'motherEmail', label: 'E-mail da mãe', kind: 'email' },
          { key: 'motherPhone', label: 'Tel/Cel da mãe', kind: 'phone' },
        ],
      },
      {
        title: 'Contato de emergência (ou responsável legal)',
        fields: [
          { key: 'emergencyName', label: 'Nome do contato', kind: 'text', required: true },
          { key: 'emergencyRelationship', label: 'Grau de parentesco', kind: 'text', required: true },
          { key: 'emergencyPhone', label: 'Tel/Cel', kind: 'phone', required: true },
          { key: 'emergencyEmail', label: 'E-mail do contato', kind: 'email' },
        ],
      },
    ],
  },
  {
    id: 'health',
    title: 'Ficha Médica',
    sections: [
      {
        title: 'Dados de saúde',
        fields: [
          { key: 'susNumber', label: 'N° do cartão SUS', kind: 'text' },
          { key: 'healthPlan', label: 'Plano de saúde', kind: 'yesno', required: true, detailLabel: 'Nome do plano' },
          { key: 'bloodType', label: 'Tipagem sanguínea', kind: 'single', options: ['A', 'B', 'O', 'AB'] },
          { key: 'rh', label: 'Fator RH', kind: 'single', options: ['Positivo', 'Negativo'] },
        ],
      },
      {
        title: 'Histórico',
        fields: [
          { key: 'diseases', label: 'Marque as doenças que já teve', kind: 'multi', options: DISEASES },
          { key: 'heart', label: 'Problemas cardíacos', kind: 'yesno', required: true, detailLabel: 'Remédios', detailOptional: true },
          { key: 'diabetic', label: 'Diabético', kind: 'yesno', required: true, detailLabel: 'Remédios', detailOptional: true },
          { key: 'kidney', label: 'Problemas renais', kind: 'yesno', required: true, detailLabel: 'Remédios', detailOptional: true },
          { key: 'psychological', label: 'Problemas psicológicos', kind: 'yesno', required: true, detailLabel: 'Remédios', detailOptional: true },
          { key: 'otherProblems', label: 'Outros problemas', kind: 'text' },
          { key: 'otherMedications', label: 'Outros medicamentos', kind: 'text' },
        ],
      },
      {
        title: 'Situação recente',
        fields: [
          { key: 'recentProblems', label: 'Problemas recentes', kind: 'yesno', required: true, detailLabel: 'Qual(s)?' },
          { key: 'recentMedications', label: 'Medicamentos recentes', kind: 'yesno', required: true, detailLabel: 'Qual(s)?' },
          { key: 'allergies', label: 'Alergias', kind: 'yesno', required: true, detailLabel: 'Qual(s)?' },
          { key: 'allergyMedications', label: 'Remédios para alergias', kind: 'yesno', required: true, detailLabel: 'Qual(s)?' },
          { key: 'recentInjury', label: 'Ferimento recente', kind: 'yesno', required: true, detailLabel: 'Qual?' },
          { key: 'recentFracture', label: 'Fratura recente', kind: 'yesno', required: true, detailLabel: 'Qual?' },
          { key: 'immobilized', label: 'Tempo imobilizado', kind: 'yesno', required: true, detailLabel: 'Qual?' },
          { key: 'surgeries', label: 'Cirurgias', kind: 'yesno', required: true, detailLabel: 'Qual(s)?' },
          { key: 'hospitalization', label: 'Motivo de internação nos últimos 5 anos', kind: 'yesno', required: true, detailLabel: 'Qual?' },
        ],
      },
      {
        title: 'Deficiência ou condição específica',
        fields: [
          { key: 'disabilities', label: 'Possui algum tipo de deficiência ou condição específica?', kind: 'multi', options: DISABILITIES },
          { key: 'notes', label: 'Observação', kind: 'longtext' },
        ],
      },
    ],
  },
];

// Chaves extras: o detalhe do "Sim" de cada pergunta sim/não.
export const detailKey = (key: string) => `${key}Detail`;

export const SIGNATURE_FIELDS = {
  place: 'signaturePlace',
  guardianName: 'guardianName',
  guardianCpf: 'signerCpf',
} as const;

export type RegistrationValues = Record<string, string | string[]>;

const ALL_FIELDS = REGISTRATION_STEPS.flatMap((s) => s.sections.flatMap((sec) => sec.fields));
const FIELD_BY_KEY = new Map(ALL_FIELDS.map((f) => [f.key, f]));

// A assinatura é guardada como traços (pontos), não como imagem: funciona igual no celular e na web,
// ocupa poucos KB e o PDF desenha direto. As coordenadas ficam num quadro de 1000 x 300.
export const SIGNATURE_WIDTH = 1000;
export const SIGNATURE_HEIGHT = 300;
export type SignatureStroke = [number, number][];
export type Signature = SignatureStroke[];

const SignatureSchema = z
  .array(
    z
      .array(z.tuple([z.number().int().min(0).max(SIGNATURE_WIDTH), z.number().int().min(0).max(SIGNATURE_HEIGHT)]))
      .min(1)
      .max(600),
  )
  .min(1, 'A assinatura é obrigatória')
  .max(80);

// Pontos soltos (um toque) não são assinatura: exige um mínimo de traço.
export function hasEnoughInk(signature: Signature | null): boolean {
  if (!signature) return false;
  return signature.reduce((sum, stroke) => sum + stroke.length, 0) >= 12;
}

const DATE_RE = /^(\d{2})\/(\d{2})\/(\d{4})$/;

export function isValidDate(text: string): boolean {
  const m = DATE_RE.exec(text);
  if (!m) return false;
  const [day, month, year] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (year < 1900 || year > new Date().getFullYear()) return false;
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export function isValidCpf(text: string): boolean {
  const d = text.replace(/\D/g, '');
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const check = (len: number) => {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += Number(d[i]) * (len + 1 - i);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  return check(9) === Number(d[9]) && check(10) === Number(d[10]);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function checkField(field: FormField, value: string | string[] | undefined): string | null {
  const empty = value === undefined || (Array.isArray(value) ? value.length === 0 : value.trim() === '');

  if (field.kind === 'multi') {
    if (value !== undefined && !Array.isArray(value)) return 'Valor inválido';
    const bad = (value as string[] | undefined)?.some((v) => !field.options?.includes(v));
    return bad ? 'Opção inválida' : null;
  }
  if (Array.isArray(value)) return 'Valor inválido';

  if (empty) return field.required ? 'Campo obrigatório' : null;
  const text = (value as string).trim();

  switch (field.kind) {
    case 'date':
      return isValidDate(text) ? null : 'Use a data no formato DD/MM/AAAA';
    case 'cpf':
      return isValidCpf(text) ? null : 'CPF inválido';
    case 'cep':
      return /^\d{5}-?\d{3}$/.test(text) ? null : 'CEP inválido';
    case 'phone': {
      const digits = text.replace(/\D/g, '');
      return digits.length === 10 || digits.length === 11 ? null : 'Telefone inválido, com DDD';
    }
    case 'email':
      return EMAIL_RE.test(text) ? null : 'E-mail inválido';
    case 'single':
      return field.options?.includes(text) ? null : 'Escolha uma opção';
    case 'yesno':
      return SIM_NAO.includes(text) ? null : 'Escolha Sim ou Não';
    default:
      return null;
  }
}

// Devolve um erro por campo (chave -> mensagem). Vazio quando está tudo certo.
export function validateRegistration(values: RegistrationValues, signature: Signature | null): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const field of ALL_FIELDS) {
    const message = checkField(field, values[field.key]);
    if (message) errors[field.key] = message;

    if (field.kind === 'yesno' && values[field.key] === 'Sim' && !field.detailOptional) {
      const detail = values[detailKey(field.key)];
      if (typeof detail !== 'string' || detail.trim() === '') errors[detailKey(field.key)] = 'Conte qual';
    }
  }

  // Precisa de um CPF: o do próprio ou o de um responsável.
  const hasCpf = (k: string) => typeof values[k] === 'string' && (values[k] as string).trim() !== '';
  if (!hasCpf('cpf') && !hasCpf('guardianCpf')) {
    errors.guardianCpf = errors.guardianCpf ?? 'Informe o CPF do desbravador ou de um responsável';
  }

  const place = values[SIGNATURE_FIELDS.place];
  if (typeof place !== 'string' || place.trim() === '') errors[SIGNATURE_FIELDS.place] = 'Campo obrigatório';
  const guardianName = values[SIGNATURE_FIELDS.guardianName];
  if (typeof guardianName !== 'string' || guardianName.trim() === '') errors[SIGNATURE_FIELDS.guardianName] = 'Campo obrigatório';
  const signerCpf = values[SIGNATURE_FIELDS.guardianCpf];
  if (typeof signerCpf !== 'string' || !isValidCpf(signerCpf)) errors[SIGNATURE_FIELDS.guardianCpf] = 'CPF inválido';

  if (!hasEnoughInk(signature)) errors.signature = 'Assine no quadro acima';

  return errors;
}

// Mantém só campos conhecidos e tira espaços das pontas.
export function sanitizeRegistration(values: RegistrationValues): RegistrationValues {
  const known = new Set<string>(Object.values(SIGNATURE_FIELDS));
  for (const f of ALL_FIELDS) {
    known.add(f.key);
    if (f.kind === 'yesno') known.add(detailKey(f.key));
  }
  const out: RegistrationValues = {};
  for (const [key, value] of Object.entries(values)) {
    if (!known.has(key)) continue;
    if (Array.isArray(value)) out[key] = value;
    else if (value.trim() !== '') out[key] = value.trim();
  }
  // Detalhe só vale quando a resposta é "Sim".
  for (const f of ALL_FIELDS) {
    if (f.kind === 'yesno' && out[f.key] !== 'Sim') delete out[detailKey(f.key)];
  }
  return out;
}

export const RegistrationInputSchema = z
  .object({
    values: z.record(z.string().max(60), z.union([z.string().max(400), z.array(z.string().max(60)).max(40)])),
    signature: SignatureSchema,
  })
  .superRefine((input, ctx) => {
    for (const key of Object.keys(input.values)) {
      if (!FIELD_BY_KEY.has(key) && !key.endsWith('Detail') && !Object.values(SIGNATURE_FIELDS).includes(key as never)) {
        ctx.addIssue({ code: 'custom', path: ['values'], message: `Campo desconhecido: ${key}` });
      }
    }
    const errors = validateRegistration(input.values, input.signature);
    for (const [key, message] of Object.entries(errors)) {
      ctx.addIssue({ code: 'custom', path: [key], message });
    }
  });

export type RegistrationInput = z.infer<typeof RegistrationInputSchema>;

export const RegistrationStatusSchema = z.object({ status: z.enum(['pending', 'entered']) });
export type RegistrationStatus = z.infer<typeof RegistrationStatusSchema>['status'];

export interface RegistrationSummary {
  id: string;
  fullName: string;
  role: string;
  birthDate: string;
  guardianName: string;
  status: RegistrationStatus;
  createdAt: string;
  enteredAt: string | null;
  // A direção liberou este desbravador para enviar a ficha de novo.
  resubmitAllowed: boolean;
}

export interface RegistrationDetail extends RegistrationSummary {
  values: RegistrationValues;
}

// Resposta do envio: inclui uma cópia em PDF para o responsável guardar.
export interface RegistrationSent {
  id: string;
  fullName: string;
  sentAt: string;
  pdfBase64: string;
}

export const AllowResubmitSchema = z.object({
  fullName: z.string().trim().min(1, 'Informe o nome').max(120),
  birthDate: z.string().refine(isValidDate, 'Use a data no formato DD/MM/AAAA'),
});
