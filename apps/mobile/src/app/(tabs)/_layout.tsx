import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';

import { Colors } from '@/constants/theme';

type IconName = keyof typeof Ionicons.glyphMap;

function tabIcon(name: IconName) {
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Ionicons name={name} color={color as string} size={size} />;
  }
  return TabIcon;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.navy,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: { backgroundColor: Colors.card, borderTopColor: Colors.border },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Início', tabBarIcon: tabIcon('home-outline') }} />
      <Tabs.Screen name="schedule" options={{ title: 'Agenda', tabBarIcon: tabIcon('calendar-outline') }} />
      <Tabs.Screen name="contact" options={{ title: 'Contato', tabBarIcon: tabIcon('chatbubble-outline') }} />
      <Tabs.Screen name="about" options={{ title: 'Sobre', tabBarIcon: tabIcon('information-circle-outline') }} />
    </Tabs>
  );
}
