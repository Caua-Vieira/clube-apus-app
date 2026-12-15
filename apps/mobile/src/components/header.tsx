import type { ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';

/** Navy band at the top of screens, with a yellow overline. */
export function Header({
  overline,
  title,
  withLogo = false,
  children,
}: {
  overline: string;
  title: string;
  /** Shows the club crest next to the title. */
  withLogo?: boolean;
  children?: ReactNode;
}) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.band, { paddingTop: top + Spacing.lg }]}>
      <View style={styles.row}>
        {withLogo && (
          <Image
            source={require('../../assets/images/logo-apus.png')}
            style={styles.logo}
            accessibilityLabel="Escudo do Clube APUS"
          />
        )}
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.overline}>{overline}</Text>
          <Text style={styles.title}>{title}</Text>
        </View>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  band: { backgroundColor: Colors.navy, paddingHorizontal: Spacing.xl, paddingBottom: Spacing.xl, gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  logo: { width: 48, height: 48, borderRadius: 12 },
  overline: { color: Colors.yellow, fontWeight: '700', fontSize: 11, letterSpacing: 2 },
  title: { color: Colors.textLight, fontWeight: '700', fontSize: 22 },
});
