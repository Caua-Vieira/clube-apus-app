import Ionicons from '@expo/vector-icons/Ionicons';
import { router, usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';

export function Header({
  overline,
  title,
  withLogo = false,
  withBack = false,
  action,
  children,
}: {
  overline: string;
  title: string;
  withLogo?: boolean;
  withBack?: boolean;
  action?: ReactNode;
  children?: ReactNode;
}) {
  const { top } = useSafeAreaInsets();
  const pathname = usePathname();

  // O painel da direção fica empilhado sobre as abas: precisa voltar até elas em vez de abrir outra cópia.
  function goHome() {
    if (pathname.startsWith('/leadership')) router.dismissTo('/');
    else router.navigate('/');
  }

  return (
    <View style={[styles.band, { paddingTop: top + Spacing.lg }]}>
      <View style={styles.row}>
        {withBack && (
          <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={() => router.back()} style={styles.back}>
            <Ionicons name="chevron-back" size={22} color={Colors.textLight} />
          </Pressable>
        )}
        {withLogo && (
          <Pressable accessibilityRole="button" accessibilityLabel="Ir para o início" onPress={goHome}>
            <Image source={require('../../assets/images/logo-apus.png')} style={styles.logo} />
          </Pressable>
        )}
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.overline}>{overline}</Text>
          <Text style={styles.title}>{title}</Text>
        </View>
        {action}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  band: { backgroundColor: Colors.navy, paddingHorizontal: Spacing.xl, paddingBottom: Spacing.xl, gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  logo: { width: 48, height: 48, borderRadius: 12 },
  back: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.navy2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overline: { color: Colors.yellow, fontWeight: '700', fontSize: 11, letterSpacing: 2 },
  title: { color: Colors.textLight, fontWeight: '700', fontSize: 22 },
});
