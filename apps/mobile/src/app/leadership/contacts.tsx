import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ParentsGroupSchema, type ContactsResponse } from '@apus/shared';

import { useConfirm } from '@/components/confirm-dialog/use-confirm';
import { Header } from '@/components/header';
import { Avatar } from '@/components/photo';
import { Button, Field, SectionTitle, Status } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useFetch } from '@/hooks/use-fetch';
import { api } from '@/lib/api';
import { fieldErrors } from '@/lib/form';
import { formatPhone } from '@/lib/whatsapp';

export default function ManageContacts() {
  const confirm = useConfirm();
  const { data, error, loading, reload } = useFetch<ContactsResponse>('/contacts');
  const [groupUrl, setGroupUrl] = useState('');
  const [groupError, setGroupError] = useState<string | undefined>();
  const [savingGroup, setSavingGroup] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  useEffect(() => {
    if (data) setGroupUrl(data.parentsGroupUrl ?? '');
  }, [data]);

  async function saveGroup() {
    const parsed = ParentsGroupSchema.safeParse({ url: groupUrl });
    if (!parsed.success) {
      setGroupError(fieldErrors(parsed.error).url);
      return;
    }
    setGroupError(undefined);
    setSavingGroup(true);
    try {
      await api('/contacts/parents-group', { method: 'PUT', body: parsed.data });
      Alert.alert('Link salvo');
    } catch (e) {
      Alert.alert('Não foi possível salvar', e instanceof Error ? e.message : undefined);
    } finally {
      setSavingGroup(false);
    }
  }

  async function move(id: string, direction: 'up' | 'down') {
    try {
      await api(`/contacts/${id}/move`, { method: 'POST', body: { direction } });
      await reload();
    } catch (e) {
      Alert.alert('Não foi possível reordenar', e instanceof Error ? e.message : undefined);
    }
  }

  async function remove(id: string, name: string) {
    const ok = await confirm({
      title: 'Apagar contato?',
      message: `${name} some da aba Contato para todos.`,
      confirmLabel: 'Apagar',
      danger: true,
      icon: 'trash-outline',
    });
    if (!ok) return;
    try {
      await api(`/contacts/${id}`, { method: 'DELETE' });
      await reload();
    } catch (e) {
      Alert.alert('Não foi possível apagar', e instanceof Error ? e.message : undefined);
    }
  }

  const contacts = data?.contacts ?? [];

  return (
    <ScrollView style={{ backgroundColor: Colors.paper }} keyboardShouldPersistTaps="handled">
      <Header withBack overline="PAINEL DA DIREÇÃO" title="Contatos" />
      <View style={styles.content}>
        <Status loading={loading && !data} error={error} />

        <SectionTitle>Grupo dos pais</SectionTitle>
        <Field
          tone="onLight"
          label="Link de convite do WhatsApp"
          placeholder="https://chat.whatsapp.com/..."
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          value={groupUrl}
          onChangeText={setGroupUrl}
          error={groupError}
        />
        <Text style={styles.hint}>No grupo: Configurações › Convidar via link › Copiar link. Deixe vazio para esconder o botão.</Text>
        <Button title="Salvar link" variant="outline" onPress={saveGroup} loading={savingGroup} />

        <View style={styles.sectionHeader}>
          <SectionTitle>Diretoria</SectionTitle>
          <Link href="/leadership/contact" style={styles.add}>
            + Adicionar
          </Link>
        </View>
        {data && contacts.length === 0 && (
          <Status loading={false} error={null} empty="Nenhum contato ainda. Toque em Adicionar." />
        )}
        {contacts.map((c, index) => (
          <View key={c.id} style={styles.row}>
            <Avatar name={c.name} photoId={c.photoId} size={44} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.name} numberOfLines={1}>
                {c.name}
              </Text>
              <Text style={styles.detail} numberOfLines={1}>
                {c.position} · {formatPhone(c.whatsapp)}
              </Text>
            </View>
            <IconButton
              icon="chevron-up"
              label={`Subir ${c.name}`}
              disabled={index === 0}
              onPress={() => move(c.id, 'up')}
            />
            <IconButton
              icon="chevron-down"
              label={`Descer ${c.name}`}
              disabled={index === contacts.length - 1}
              onPress={() => move(c.id, 'down')}
            />
            <IconButton
              icon="create-outline"
              label={`Editar ${c.name}`}
              onPress={() => router.push({ pathname: '/leadership/contact', params: { id: c.id } })}
            />
            <IconButton icon="trash-outline" label={`Apagar ${c.name}`} danger onPress={() => remove(c.id, c.name)} />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function IconButton({
  icon,
  label,
  onPress,
  disabled = false,
  danger = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.iconButton, disabled && { opacity: 0.3 }]}>
      <Ionicons name={icon} size={20} color={danger ? Colors.red : Colors.blue} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.xl, gap: Spacing.md },
  hint: { fontSize: 13, lineHeight: 19, color: Colors.textMuted },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.lg },
  add: { color: Colors.blue, fontWeight: '700', fontSize: 15, padding: Spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.card,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    paddingLeft: Spacing.md,
  },
  name: { fontSize: 15, fontWeight: '700', color: Colors.text },
  detail: { fontSize: 12, color: Colors.textMuted },
  iconButton: { width: 36, height: 44, alignItems: 'center', justifyContent: 'center' },
});
