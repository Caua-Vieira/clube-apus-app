import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { RegistrationSummary } from '@apus/shared';

import { useConfirm } from '@/components/confirm-dialog/use-confirm';
import { Header } from '@/components/header';
import { Card, Status } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useFetch } from '@/hooks/use-fetch';
import { api } from '@/lib/api';
import { relativeTime } from '@/lib/dates';
import { downloadPdf, pdfFileName } from '@/lib/download';

export default function Registrations() {
  const { data, error, loading, reload } = useFetch<RegistrationSummary[]>('/registrations');
  const confirm = useConfirm();
  const [busy, setBusy] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  async function run(id: string, action: () => Promise<unknown>, failTitle: string) {
    setBusy(id);
    try {
      await action();
    } catch (e) {
      Alert.alert(failTitle, e instanceof Error ? e.message : undefined);
    } finally {
      setBusy(null);
    }
  }

  const download = (r: RegistrationSummary) =>
    run(r.id, () => downloadPdf(`/registrations/${r.id}/pdf`, pdfFileName('fichas', r.fullName)), 'Não foi possível baixar');

  const toggleEntered = (r: RegistrationSummary) =>
    run(
      r.id,
      async () => {
        await api(`/registrations/${r.id}/status`, { method: 'PUT', body: { status: r.status === 'pending' ? 'entered' : 'pending' } });
        await reload();
      },
      'Não foi possível atualizar',
    );

  async function remove(r: RegistrationSummary) {
    const ok = await confirm({
      title: 'Apagar fichas?',
      message: `As fichas de ${r.fullName} serão apagadas do app. Baixe o PDF antes, se ainda precisar delas.`,
      confirmLabel: 'Apagar',
      danger: true,
      icon: 'trash-outline',
    });
    if (!ok) return;
    await run(
      r.id,
      async () => {
        await api(`/registrations/${r.id}`, { method: 'DELETE' });
        await reload();
      },
      'Não foi possível apagar',
    );
  }

  const pending = data?.filter((r) => r.status === 'pending').length ?? 0;

  return (
    <ScrollView
      style={{ backgroundColor: Colors.paper }}
      refreshControl={<RefreshControl refreshing={false} onRefresh={reload} />}>
      <Header withBack overline="PAINEL DA DIREÇÃO" title="Fichas recebidas" />
      <View style={styles.content}>
        <Text style={styles.hint}>
          Baixe o PDF, lance no SGC e marque como lançada. Depois de lançar, apague a ficha: ela tem dados pessoais e de saúde.
        </Text>
        <Status
          loading={loading && !data}
          error={error}
          empty={data?.length === 0 ? 'Nenhuma ficha recebida ainda.' : undefined}
        />
        {data && data.length > 0 && <Text style={styles.count}>{pending} para lançar no SGC</Text>}
        {data?.map((r) => {
          const entered = r.status === 'entered';
          return (
            <Card key={r.id} style={{ gap: Spacing.md }}>
              <View style={styles.cardTop}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.name}>{r.fullName}</Text>
                  <Text style={styles.meta}>
                    {[r.role, r.birthDate && `nasc. ${r.birthDate}`].filter(Boolean).join(' · ')}
                  </Text>
                  <Text style={styles.meta}>
                    Enviada {relativeTime(r.createdAt)}
                    {r.guardianName ? ` por ${r.guardianName}` : ''}
                  </Text>
                </View>
                <View style={[styles.badge, entered ? styles.badgeDone : styles.badgePending]}>
                  <Text style={[styles.badgeText, { color: entered ? Colors.green : Colors.gold }]}>
                    {entered ? 'Lançada' : 'Pendente'}
                  </Text>
                </View>
              </View>
              <View style={styles.actions}>
                <RowAction icon="download-outline" label="Baixar PDF" onPress={() => download(r)} disabled={busy === r.id} primary />
                <RowAction
                  icon={entered ? 'arrow-undo-outline' : 'checkmark-done-outline'}
                  label={entered ? 'Desfazer' : 'Marcar lançada'}
                  onPress={() => toggleEntered(r)}
                  disabled={busy === r.id}
                />
                <RowAction icon="trash-outline" label="Apagar" onPress={() => remove(r)} disabled={busy === r.id} danger />
              </View>
            </Card>
          );
        })}
      </View>
    </ScrollView>
  );
}

function RowAction({
  icon,
  label,
  onPress,
  disabled,
  primary,
  danger,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  primary?: boolean;
  danger?: boolean;
}) {
  const color = danger ? Colors.red : primary ? Colors.navy : Colors.blue;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={[styles.action, primary && { backgroundColor: Colors.yellow }, disabled && { opacity: 0.5 }]}>
      <Ionicons name={icon} size={18} color={color} />
      <Text style={[styles.actionText, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.xl, gap: Spacing.md },
  hint: { fontSize: 13, lineHeight: 19, color: Colors.textMuted },
  count: { fontSize: 14, fontWeight: '700', color: Colors.navy },
  cardTop: { flexDirection: 'row', gap: Spacing.md, alignItems: 'flex-start' },
  name: { fontSize: 16, fontWeight: '700', color: Colors.text },
  meta: { fontSize: 12, color: Colors.textMuted },
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgePending: { backgroundColor: '#FFF3D1' },
  badgeDone: { backgroundColor: '#DDF3E8' },
  badgeText: { fontSize: 11, fontWeight: '800' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.sm,
    backgroundColor: Colors.cardSoft,
  },
  actionText: { fontSize: 13, fontWeight: '700' },
});
