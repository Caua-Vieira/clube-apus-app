import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { Cores } from '@/constants/tema';
import { SessaoProvider, useSessao } from '@/lib/sessao';

SplashScreen.preventAutoHideAsync();

function Navegacao() {
  const { sessao, carregando } = useSessao();

  useEffect(() => {
    if (!carregando) SplashScreen.hideAsync();
  }, [carregando]);

  // Mantém a tela de abertura enquanto lê a sessão salva no aparelho.
  if (carregando) return null;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Cores.papel } }}>
      {/* Sem sessão: entrada com o código do clube ou login da direção */}
      <Stack.Protected guard={!sessao}>
        <Stack.Screen name="entrada" />
        <Stack.Screen name="login-direcao" />
      </Stack.Protected>

      {/* Com sessão (pais, membros ou direção) */}
      <Stack.Protected guard={!!sessao}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="evento/[id]" />
      </Stack.Protected>

      {/* Só a direção */}
      <Stack.Protected guard={sessao?.perfil === 'direcao'}>
        <Stack.Screen name="direcao" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SessaoProvider>
      <StatusBar style="light" />
      <Navegacao />
    </SessaoProvider>
  );
}
