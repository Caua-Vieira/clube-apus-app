import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Announcement, Event } from '@apus/shared';

import { useConfirm } from '@/components/confirm-dialog/use-confirm';
import { RegistrationHomeCard } from '@/components/registration-card';
import { Header } from '@/components/header';
import { Card, SectionTitle, Status } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useFetch } from '@/hooks/use-fetch';
import { audienceTag } from '@/lib/audience';
import { dateTime, daysUntil, relativeTime } from '@/lib/dates';
import { useSession } from '@/lib/session';

export default function Home() {
  const { session, signOut } = useSession();
  const confirm = useConfirm();
  const events = useFetch<Event[]>('/events');
  const announcements = useFetch<Announcement[]>('/announcements');
  const next = events.data?.[0];

  async function confirmSignOut() {
    const ok = await confirm({
      title: 'Sair do app?',
      message: 'Para entrar de novo, você vai precisar do código do clube ou do login da direção.',
      confirmLabel: 'Sair',
      icon: 'log-out-outline',
    });
    if (ok) await signOut();
  }

  const refresh = () => {
    void events.reload();
    void announcements.reload();
  };

  return (
    <ScrollView
      style={{ backgroundColor: Colors.paper }}
      refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} />}>
      <Header
        withLogo
        overline="CLUBE APUS"
        title={session?.role === 'board' ? 'Olá, diretoria!' : 'Olá, família!'}
        action={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sair do app"
            onPress={confirmSignOut}
            style={styles.signOut}>
            <Ionicons name="log-out-outline" size={22} color={Colors.textLight} />
          </Pressable>
        }>
        {session?.role === 'leadership' && (
          <Link href="/leadership" style={styles.leadershipLink}>
            Abrir painel da direção ›
          </Link>
        )}
      </Header>

      <View style={styles.content}>
        {next && (
          <Link href={{ pathname: '/event/[id]', params: { id: next.id } }} asChild>
            <Pressable accessibilityRole="link" style={styles.highlight}>
              <Text style={styles.highlightLabel}>PRÓXIMO EVENTO</Text>
              <Text style={styles.highlightTitle}>{next.title}</Text>
              <Text style={styles.highlightInfo}>
                {[dateTime(next.startsAt), next.location].filter(Boolean).join(' · ')}
              </Text>
              <Text style={styles.highlightCountdown}>
                {daysUntil(next.startsAt) <= 0 ? 'É hoje!' : `Faltam ${daysUntil(next.startsAt)} dias`}
              </Text>
            </Pressable>
          </Link>
        )}

        <RegistrationHomeCard />

        <SectionTitle>Avisos do clube</SectionTitle>
        <Status
          loading={announcements.loading && !announcements.data}
          error={announcements.error}
          empty={announcements.data?.length === 0 ? 'Nenhum aviso por enquanto.' : undefined}
        />
        {announcements.data?.map((announcement) => (
          <Card
            key={announcement.id}
            style={announcement.priority === 'important' ? styles.important : undefined}>
            <Text style={styles.announcementTitle}>{announcement.title}</Text>
            <Text style={styles.announcementText}>{announcement.message}</Text>
            <Text style={styles.announcementMeta}>
              {[session?.role === 'leadership' ? audienceTag(announcement.audience) : null, announcement.author, relativeTime(announcement.createdAt)]
                .filter(Boolean)
                .join(' · ')}
            </Text>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  signOut: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.navy2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: Spacing.xl, gap: Spacing.md },
  leadershipLink: { color: Colors.yellow, fontWeight: '700', marginTop: Spacing.sm, paddingVertical: Spacing.xs },
  highlight: { backgroundColor: Colors.yellow, borderRadius: Radius.lg, padding: Spacing.lg, gap: 6, marginBottom: Spacing.sm },
  highlightLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 1.8, color: Colors.navy },
  highlightTitle: { fontSize: 22, fontWeight: '800', color: Colors.navy },
  highlightInfo: { fontSize: 14, color: Colors.navy },
  highlightCountdown: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.navy,
    color: Colors.textLight,
    fontSize: 12,
    fontWeight: '700',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    overflow: 'hidden',
    marginTop: 4,
  },
  important: { borderColor: Colors.red, borderLeftWidth: 1 },
  announcementTitle: { fontSize: 15, fontWeight: '700', color: Colors.text },
  announcementText: { fontSize: 14, color: Colors.textSecondary, marginTop: 4, lineHeight: 20 },
  announcementMeta: { fontSize: 12, color: Colors.textMuted, marginTop: 8 },
});
