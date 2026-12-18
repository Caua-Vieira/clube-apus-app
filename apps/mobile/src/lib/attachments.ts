import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';
import { ATTACHMENT_MAX_BYTES, ATTACHMENT_MIME_TYPES, type EventAttachment } from '@apus/shared';

import { downloadFile } from '@/lib/download';

export type AttachmentMime = (typeof ATTACHMENT_MIME_TYPES)[number];

// Arquivo escolhido, ainda não enviado (vai depois que o evento for salvo).
export interface PendingAttachment {
  name: string;
  mimeType: AttachmentMime;
  base64: string;
  size: number;
}

const EXTENSION: Record<AttachmentMime, string> = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' };

export const attachmentLabel = (mime: string) => (mime === 'application/pdf' ? 'PDF' : 'Imagem');

export function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

// Nome seguro para salvar no aparelho, sempre com a extensão certa (os leitores dependem dela).
function safeFileName(name: string, mimeType: string): string {
  const slug = name
    .replace(/\.[a-zA-Z0-9]{2,5}$/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);
  return `${slug || 'arquivo'}.${EXTENSION[mimeType as AttachmentMime] ?? 'pdf'}`;
}

function guessMime(name: string, reported?: string): AttachmentMime | null {
  if (reported && (ATTACHMENT_MIME_TYPES as readonly string[]).includes(reported)) return reported as AttachmentMime;
  const ext = name.split('.').pop()?.toLowerCase();
  if (ext === 'pdf') return 'application/pdf';
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  if (ext === 'png') return 'image/png';
  return null;
}

// Abre o seletor de arquivos. Devolve o arquivo ou null se a pessoa cancelou; erros viram exceção com texto para a tela.
export async function pickAttachment(): Promise<PendingAttachment | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: [...ATTACHMENT_MIME_TYPES],
    // No Android lemos direto da uri content://: a cópia no cache do seletor não é legível pelo expo-file-system.
    copyToCacheDirectory: Platform.OS !== 'android',
    base64: true,
  });
  if (result.canceled || !result.assets[0]) return null;

  const asset = result.assets[0];
  const mimeType = guessMime(asset.name, asset.mimeType);
  if (!mimeType) throw new Error('Escolha um arquivo PDF, JPEG ou PNG.');
  const tooBig = () => new Error('O arquivo é maior que 3 MB. Reduza ou comprima o PDF e tente de novo.');
  if (asset.size && asset.size > ATTACHMENT_MAX_BYTES) throw tooBig();

  // A opção base64 do seletor só existe na web, onde ela vem como data URL ("data:...;base64,").
  let base64: string;
  try {
    base64 = Platform.OS === 'web' ? (asset.base64 ?? '') : await new File(asset.uri).base64();
  } catch (e) {
    console.warn('[attachments] falha ao ler o arquivo', asset.uri, e);
    throw new Error('Não foi possível ler o arquivo. Tente de novo.');
  }
  base64 = base64.replace(/^data:[^,]*,/, '');
  if (!base64) throw new Error('Não foi possível ler o arquivo. Tente de novo.');

  // base64 tem ~4/3 do tamanho real.
  const size = asset.size ?? Math.floor((base64.length * 3) / 4);
  if (size > ATTACHMENT_MAX_BYTES) throw tooBig();

  return { name: asset.name.slice(0, 160), mimeType, base64, size };
}

export function openAttachment(attachment: EventAttachment): Promise<void> {
  return downloadFile(`/attachments/${attachment.id}`, safeFileName(attachment.name, attachment.mimeType), attachment.mimeType);
}
