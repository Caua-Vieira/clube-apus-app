import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { authorizedRequest } from '@/lib/api';

const UTI: Record<string, string> = {
  'application/pdf': 'com.adobe.pdf',
  'image/jpeg': 'public.jpeg',
  'image/png': 'public.png',
};

// Baixa um arquivo protegido pelo login. No celular abre a folha de compartilhar
// (abrir no leitor de PDF, salvar nos Arquivos, WhatsApp...); na web, baixa direto pelo navegador.
export async function downloadFile(path: string, fileName: string, mimeType: string): Promise<void> {
  const { url, headers } = authorizedRequest(path);

  if (Platform.OS === 'web') {
    const response = await fetch(url, { headers });
    if (!response.ok) throw new Error('Não foi possível baixar o arquivo.');
    const blobUrl = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(blobUrl);
    return;
  }

  const file = await File.downloadFileAsync(url, new File(Paths.cache, fileName), { headers, idempotent: true });
  if (!(await Sharing.isAvailableAsync())) throw new Error('Este aparelho não consegue compartilhar arquivos.');
  await Sharing.shareAsync(file.uri, { mimeType, UTI: UTI[mimeType], dialogTitle: fileName });
}

export const downloadPdf = (path: string, fileName: string) => downloadFile(path, fileName, 'application/pdf');

// Nome de arquivo seguro: sem acento, espaço ou símbolo.
export function pdfFileName(prefix: string, name: string): string {
  const slug = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return `${prefix}-${slug || 'desbravador'}.pdf`;
}

// Salva e compartilha um PDF que já está em memória (base64), como a cópia da ficha enviada.
export async function sharePdfBase64(base64: string, fileName: string): Promise<void> {
  if (Platform.OS === 'web') {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const blobUrl = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(blobUrl);
    return;
  }

  const file = new File(Paths.cache, fileName);
  if (!file.exists) file.create();
  file.write(base64, { encoding: 'base64' });
  if (!(await Sharing.isAvailableAsync())) throw new Error('Este aparelho não consegue compartilhar arquivos.');
  await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: fileName });
}
