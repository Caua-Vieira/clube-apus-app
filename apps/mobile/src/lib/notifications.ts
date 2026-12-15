import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { PushData } from '@apus/shared';

import { api } from './api';
import { getItem, removeItem, setItem } from './storage';

const TOKEN_KEY = 'apus.pushToken';

// Com o app aberto, a notificação também aparece no topo da tela.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// Pede permissão, pega o token do Expo e cadastra o aparelho na API.
// Devolve sem fazer nada onde não há push: web, simulador, permissão negada ou build sem projectId (Expo Go).
export async function registerForPush(): Promise<void> {
  if (Platform.OS === 'web' || !Device.isDevice) return;

  try {
    if (Platform.OS === 'android') {
      // O canal "default" é o mesmo que a API usa no channelId das mensagens.
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Avisos do clube',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#F4B400',
      });
    }

    const current = await Notifications.getPermissionsAsync();
    const granted = current.granted || (await Notifications.requestPermissionsAsync()).granted;
    if (!granted) return;

    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (!projectId) {
      console.warn('Push desligado: falta o projectId do EAS (rode "npx eas-cli init" em apps/mobile).');
      return;
    }

    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
    await api('/devices', { method: 'POST', body: { token, platform: Platform.OS } });
    await setItem(TOKEN_KEY, token);
  } catch (error) {
    // Sem push o app continua funcionando; só não recebe notificações.
    console.warn('Não foi possível ativar as notificações:', error);
  }
}

// Ao sair da conta, o aparelho para de receber notificações do clube.
export async function unregisterFromPush(): Promise<void> {
  const token = await getItem(TOKEN_KEY);
  if (!token) return;
  try {
    await api('/devices/unregister', { method: 'POST', body: { token } });
  } catch {
    // Se falhar (sem internet, sessão já expirada), a API limpa quando o Expo avisar que o token morreu.
  } finally {
    await removeItem(TOKEN_KEY);
  }
}

// Para onde ir quando a pessoa toca na notificação.
export function routeFor(data: unknown): string | null {
  const push = data as Partial<PushData> | undefined;
  if (push?.kind === 'event' && push.eventId) return `/event/${push.eventId}`;
  if (push?.kind === 'announcement') return '/';
  return null;
}
