import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import { getItem, setItem } from './storage';

// Comprovante de fichas enviadas, guardado só neste aparelho (sem login).
// Tem nome e data de nascimento, nunca os dados de saúde: serve para o app saber que
// a ficha do ano já foi enviada. Quem troca de celular recupera o aviso pelo servidor.
const KEY = 'apus.registration-receipts';

export interface Receipt {
  fullName: string;
  birthDate: string;
  year: number;
  // Vazio quando o servidor avisou que a ficha já existia e não deu a data.
  sentAt: string | null;
}

const normalize = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

export async function getReceipts(): Promise<Receipt[]> {
  try {
    const raw = await getItem(KEY);
    return raw ? (JSON.parse(raw) as Receipt[]) : [];
  } catch {
    return [];
  }
}

export async function addReceipt(receipt: Receipt): Promise<void> {
  const all = await getReceipts();
  const same = (r: Receipt) =>
    r.year === receipt.year && r.birthDate === receipt.birthDate && normalize(r.fullName) === normalize(receipt.fullName);
  await setItem(KEY, JSON.stringify([...all.filter((r) => !same(r)), receipt]));
}

export const currentYear = () => new Date().getFullYear();

// Comprovantes do ano corrente, atualizados sempre que a tela volta ao foco.
export function useReceipts() {
  const [receipts, setReceipts] = useState<Receipt[] | null>(null);
  useFocusEffect(
    useCallback(() => {
      void getReceipts().then((all) => setReceipts(all.filter((r) => r.year === currentYear())));
    }, []),
  );
  return receipts;
}
