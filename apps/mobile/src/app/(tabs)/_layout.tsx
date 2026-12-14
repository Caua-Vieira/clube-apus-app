import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';

import { Cores } from '@/constants/tema';

type Icone = keyof typeof Ionicons.glyphMap;

function icone(nome: Icone) {
  return ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={nome} color={color as string} size={size} />
  );
}

export default function AbasLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Cores.marinho,
        tabBarInactiveTintColor: Cores.textoApagado,
        tabBarStyle: { backgroundColor: Cores.cartao, borderTopColor: Cores.borda },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Início', tabBarIcon: icone('home-outline') }} />
      <Tabs.Screen name="agenda" options={{ title: 'Agenda', tabBarIcon: icone('calendar-outline') }} />
      <Tabs.Screen name="contato" options={{ title: 'Contato', tabBarIcon: icone('chatbubble-outline') }} />
      <Tabs.Screen name="sobre" options={{ title: 'Sobre', tabBarIcon: icone('information-circle-outline') }} />
    </Tabs>
  );
}
