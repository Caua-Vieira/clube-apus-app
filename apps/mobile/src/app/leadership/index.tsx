import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, router, useFocusEffect, type Href } from 'expo-router';
import { useCallback } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EVENT_TYPE_LABEL, type Announcement, type Event } from '@apus/shared';

import { useConfirm } from '@/components/confirm-dialog/use-confirm';
import { Header } from '@/components/header';
import { Button, Card, SectionTitle, Status } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useFetch } from '@/hooks/use-fetch';
import { api } from '@/lib/api';
import { audienceTag } from '@/lib/audience';
import { dateTime, relativeTime } from '@/lib/dates';
import { useSession } from '@/lib/session';

export default function LeadershipPanel() {
  const { session, signOut } = useSession();
  const confirm = useConfirm();
  const accessCode = useFetch<{ code: string | null }>('/club/access-code');
  const boardCode = useFetch<{ code: string | null }>('/club/board-access-code');
  const announcements = useFetch<Announcement[]>('/announcements');
  const events = useFetch<Event[]>('/events');

  const reloadAll = useCallback(() => {
    void accessCode.reload();
    void boardCode.reload();
    void announcements.reload();
    void events.reload();
  }, [accessCode.reload, boardCode.reload, announcements.reload, events.reload]);

  // Volta dos formulários com a lista já atualizada.
  useFocusEffect(reloadAll);

  async function confirmDelete(kind: 'aviso' | 'evento', title: string, path: string, onDone: () => void) {
    const ok = await confirm({
      title: `Apagar ${kind}?`,
      message: `"${title}" some do app para quem o vê.`,
      confirmLabel: 'Apagar',
      danger: true,
      icon: 'trash-outline',
    });
    if (!ok) return;
    api(path, { method: 'DELETE' })
      .then(onDone)
      .catch((e) => Alert.alert('Não foi possível apagar', e instanceof Error ? e.message : undefined));
  }

  async function confirmSignOut() {
    const ok = await confirm({
      title: 'Sair da conta?',
      message: 'Para voltar ao painel, você vai precisar entrar com e-mail e senha.',
      confirmLabel: 'Sair',
      icon: 'log-out-outline',
    });
    if (ok) await signOut();
  }

  return (
    <ScrollView
      style={{ backgroundColor: Colors.paper }}
      refreshControl={<RefreshControl refreshing={false} onRefresh={reloadAll} />}>
      <Header withLogo overline="PAINEL DA DIREÇÃO" title={`Olá, ${session?.user?.name ?? 'direção'}`} />

      <View style={styles.content}>
        <View style={styles.actions}>
          <ActionButton icon="megaphone-outline" label="Novo aviso" href="/leadership/announcement" primary />
          <ActionButton icon="calendar-outline" label="Novo evento" href="/leadership/event" />
          <ActionButton icon="key-outline" label="Códigos" href="/leadership/access-code" />
          <ActionButton icon="people-outline" label="Contatos" href="/leadership/contacts" />
          <ActionButton icon="information-circle-outline" label="Sobre" href="/leadership/about" />
          <ActionButton icon="document-text-outline" label="Fichas" href="/leadership/registrations" />
        </View>

        <Card>
          <SectionTitle>Código dos responsáveis</SectionTitle>
          <Status loading={accessCode.loading && !accessCode.data} error={accessCode.error} />
          {accessCode.data && <Text style={styles.code}>{accessCode.data.code ?? 'Ainda não definido'}</Text>}
          <Text style={styles.hint}>Divulgue este código aos pais para eles entrarem no app.</Text>
        </Card>
        <Card>
          <SectionTitle>Código da diretoria</SectionTitle>
          <Status loading={boardCode.loading && !boardCode.data} error={boardCode.error} />
          {boardCode.data && <Text style={styles.code}>{boardCode.data.code ?? 'Ainda não definido'}</Text>}
          <Text style={styles.hint}>Só para a diretoria. Mostra o que é publicado "Só diretoria".</Text>
        </Card>

        <SectionTitle>Avisos publicados</SectionTitle>
        <Status
          loading={announcements.loading && !announcements.data}
          error={announcements.error}
          empty={announcements.data?.length === 0 ? 'Nenhum aviso publicado.' : undefined}
        />
        {announcements.data?.map((a) => (
          <ManageRow
            key={a.id}
            title={a.title}
            subtitle={[
              audienceTag(a.audience),
              a.priority === 'important' ? 'Importante' : null,
              a.author,
              relativeTime(a.createdAt),
            ]
              .filter(Boolean)
              .join(' · ')}
            onEdit={() => router.push({ pathname: '/leadership/announcement', params: { id: a.id } })}
            onDelete={() => confirmDelete('aviso', a.title, `/announcements/${a.id}`, announcements.reload)}
          />
        ))}

        <SectionTitle>Próximos eventos</SectionTitle>
        <Status
          loading={events.loading && !events.data}
          error={events.error}
          empty={events.data?.length === 0 ? 'Nenhum evento marcado.' : undefined}
        />
        {events.data?.map((e) => (
          <ManageRow
            key={e.id}
            title={e.title}
            subtitle={[audienceTag(e.audience), EVENT_TYPE_LABEL[e.type], dateTime(e.startsAt)].filter(Boolean).join(' · ')}
            onEdit={() => router.push({ pathname: '/leadership/event', params: { id: e.id } })}
            onDelete={() => confirmDelete('evento', e.title, `/events/${e.id}`, events.reload)}
          />
        ))}

        <View style={styles.footer}>
          <Button title="Voltar ao app" onPress={() => router.back()} />
          <Button title="Sair da conta" variant="outline" onPress={confirmSignOut} />
        </View>
      </View>
    </ScrollView>
  );
}

function ActionButton({
  icon,
  label,
  href,
  primary = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  href: Href;
  primary?: boolean;
}) {
  return (
    <Link href={href} asChild>
      <Pressable accessibilityRole="button" style={StyleSheet.flatten([styles.action, primary && { backgroundColor: Colors.yellow }])}>
        <Ionicons name={icon} size={24} color={primary ? Colors.navy : Colors.blue} />
        <Text style={styles.actionText}>{label}</Text>
      </Pressable>
    </Link>
  );
}

function ManageRow({
  title,
  subtitle,
  onEdit,
  onDelete,
}: {
  title: string;
  subtitle: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.rowSubtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Editar ${title}`} onPress={onEdit} style={styles.iconButton}>
        <Ionicons name="create-outline" size={20} color={Colors.blue} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`Apagar ${title}`} onPress={onDelete} style={styles.iconButton}>
        <Ionicons name="trash-outline" size={20} color={Colors.red} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.xl, gap: Spacing.md },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  action: {
    flexGrow: 1,
    flexBasis: '30%',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderRadius: Radius.md,
    backgroundColor: Colors.cardSoft,
  },
  actionText: { fontSize: 13, fontWeight: '700', color: Colors.navy },
  code: { fontSize: 28, fontWeight: '800', letterSpacing: 3, color: Colors.navy, marginTop: Spacing.sm },
  hint: { fontSize: 13, color: Colors.textMuted, marginTop: Spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.card,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.xs,
  },
  rowTitle: { fontSize: 15, fontWeight: '700', color: Colors.text },
  rowSubtitle: { fontSize: 12, color: Colors.textMuted },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  footer: { gap: Spacing.md, marginTop: Spacing.lg },
});
