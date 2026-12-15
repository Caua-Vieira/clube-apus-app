import * as Notifications from 'expo-notifications';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { ConfirmProvider } from '@/components/confirm-dialog/confirm-provider';
import { Colors } from '@/constants/theme';
import { routeFor } from '@/lib/notifications';
import { SessionProvider, useSession } from '@/lib/session';

SplashScreen.preventAutoHideAsync();

function Navigation() {
  const { session, loading } = useSession();

  useEffect(() => {
    if (!loading) SplashScreen.hideAsync();
  }, [loading]);

  // Tocar numa notificação abre o evento ou os avisos (também quando o app estava fechado).
  const response = Notifications.useLastNotificationResponse();
  useEffect(() => {
    if (loading || !session || !response) return;
    if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const route = routeFor(response.notification.request.content.data);
    if (route) router.push(route as Parameters<typeof router.push>[0]);
    Notifications.clearLastNotificationResponse();
  }, [loading, session, response]);

  // Mantém a splash enquanto lê a sessão salva no aparelho.
  if (loading) return null;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.paper } }}>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="welcome" />
        <Stack.Screen name="leadership-login" />
      </Stack.Protected>

      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="event/[id]" />
      </Stack.Protected>

      <Stack.Protected guard={session?.role === 'leadership'}>
        <Stack.Screen name="leadership" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SessionProvider>
      <ConfirmProvider>
        <StatusBar style="light" />
        <Navigation />
      </ConfirmProvider>
    </SessionProvider>
  );
}
