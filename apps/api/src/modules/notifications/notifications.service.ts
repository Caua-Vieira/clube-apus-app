import type { PushData } from '@apus/shared';

import { env } from '../../config/env';
import { activeTokens, removeTokens } from '../devices/devices.service';

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';
// Limite do serviço de push do Expo por requisição.
const BATCH_SIZE = 100;

interface PushMessage {
  title: string;
  body: string;
  data: PushData;
}

type PushTicket =
  | { status: 'ok'; id: string }
  | { status: 'error'; message: string; details?: { error?: string } };

// Envia para todos os aparelhos ativos. Nunca lança: falha de push não pode derrubar quem publicou.
export async function sendToAll(message: PushMessage): Promise<void> {
  try {
    const tokens = await activeTokens();
    const invalid: string[] = [];

    for (let i = 0; i < tokens.length; i += BATCH_SIZE) {
      const batch = tokens.slice(i, i + BATCH_SIZE);
      const tickets = await send(
        batch.map((to) => ({ to, ...message, sound: 'default', channelId: 'default', priority: 'high' })),
      );
      tickets.forEach((ticket, index) => {
        if (ticket.status === 'error' && ticket.details?.error === 'DeviceNotRegistered') {
          invalid.push(batch[index]);
        }
      });
    }

    // Aparelho desinstalou o app ou revogou a permissão: para de mandar para ele.
    await removeTokens(invalid);
  } catch (error) {
    console.error('Falha ao enviar notificações:', error);
  }
}

async function send(messages: object[]): Promise<PushTicket[]> {
  const response = await fetch(EXPO_PUSH_URL, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(env.EXPO_ACCESS_TOKEN ? { Authorization: `Bearer ${env.EXPO_ACCESS_TOKEN}` } : {}),
    },
    body: JSON.stringify(messages),
  });

  if (!response.ok) {
    throw new Error(`Expo push respondeu ${response.status}: ${await response.text()}`);
  }
  const { data } = (await response.json()) as { data: PushTicket[] };
  return data;
}
