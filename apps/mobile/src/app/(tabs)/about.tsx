import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { About as AboutData } from '@apus/shared';

import { Header } from '@/components/header';
import { Photo } from '@/components/photo';
import { Card, SectionTitle, Status } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useFetch } from '@/hooks/use-fetch';

export default function About() {
  const { data, error, loading, reload } = useFetch<AboutData>('/club/about');
  const { width } = useWindowDimensions();
  // Volta à aba com o que a direção acabou de editar.
  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  const years = data?.foundedYear ? new Date().getFullYear() - data.foundedYear : null;
  const photoWidth = Math.min(width - Spacing.xl * 2, 420) * 0.8;
  const isEmpty = data && !data.foundedYear && !data.history && !data.lastYear && data.photoIds.length === 0;

  return (
    <ScrollView
      style={{ backgroundColor: Colors.paper }}
      refreshControl={<RefreshControl refreshing={false} onRefresh={reload} />}>
      <Header withLogo overline="SOBRE O CLUBE" title="Clube APUS">
        <Text style={styles.subtitle}>São Roque/SP · Sempre Desbravador</Text>
      </Header>
      <View style={styles.content}>
        <Status
          loading={loading && !data}
          error={error}
          empty={isEmpty ? 'A direção ainda vai contar a nossa história aqui.' : undefined}
        />

        {years !== null && (
          <View style={styles.badge}>
            <Text style={styles.badgeNumber}>{years}</Text>
            <Text style={styles.badgeText}>
              {years === 1 ? 'ano' : 'anos'} de clube · desde {data!.foundedYear}
            </Text>
          </View>
        )}

        {data && data.photoIds.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -Spacing.xl }}
            contentContainerStyle={{ gap: Spacing.md, paddingHorizontal: Spacing.xl }}>
            {data.photoIds.map((id) => (
              <Photo key={id} id={id} style={[styles.photo, { width: photoWidth, height: photoWidth * 0.75 }]} />
            ))}
          </ScrollView>
        )}

        {!!data?.history && (
          <Card>
            <SectionTitle>Nossa história</SectionTitle>
            <Text style={styles.text}>{data.history}</Text>
          </Card>
        )}
        {!!data?.lastYear && (
          <Card>
            <SectionTitle>Nosso último ano</SectionTitle>
            <Text style={styles.text}>{data.lastYear}</Text>
          </Card>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  subtitle: { color: Colors.textLightSoft, fontSize: 13, marginTop: 2 },
  content: { padding: Spacing.xl, gap: Spacing.md },
  badge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.sm,
    backgroundColor: Colors.yellow,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  badgeNumber: { fontSize: 32, fontWeight: '800', color: Colors.navy },
  badgeText: { fontSize: 14, fontWeight: '600', color: Colors.navy, flexShrink: 1 },
  photo: { borderRadius: Radius.md, backgroundColor: Colors.cardSoft },
  text: { fontSize: 15, lineHeight: 22, color: Colors.textSecondary, marginTop: Spacing.sm },
});
