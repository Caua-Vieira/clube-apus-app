import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { AnnouncementInputSchema, type Announcement, type AnnouncementPriority } from '@apus/shared';

import { Header } from '@/components/header';
import { Button, ChoiceChips, Field, Status, SwitchRow } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { api } from '@/lib/api';
import { fieldErrors } from '@/lib/form';

const PRIORITIES: { value: AnnouncementPriority; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'important', label: 'Importante' },
];

export default function AnnouncementForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = !!id;

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState<AnnouncementPriority>('normal');
  // Só faz sentido ao publicar; editar não notifica de novo.
  const [notify, setNotify] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    api<Announcement>(`/announcements/${id}`)
      .then((a) => {
        setTitle(a.title);
        setMessage(a.message);
        setPriority(a.priority);
      })
      .catch((e) => setLoadError(e instanceof Error ? e.message : 'Erro ao carregar'))
      .finally(() => setLoading(false));
  }, [id]);

  async function save() {
    const parsed = AnnouncementInputSchema.safeParse({ title, message, priority, notify });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await api(editing ? `/announcements/${id}` : '/announcements', {
        method: editing ? 'PUT' : 'POST',
        body: parsed.data,
      });
      router.back();
    } catch (e) {
      Alert.alert('Não foi possível salvar', e instanceof Error ? e.message : undefined);
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <ScrollView style={{ backgroundColor: Colors.paper }} keyboardShouldPersistTaps="handled">
        <Header withBack overline="PAINEL DA DIREÇÃO" title={editing ? 'Editar aviso' : 'Novo aviso'} />
        <View style={styles.content}>
          <Status loading={loading} error={loadError} />
          {!loading && !loadError && (
            <>
              <Field
                tone="onLight"
                label="Título"
                placeholder="Ex.: Reunião de domingo"
                value={title}
                onChangeText={setTitle}
                error={errors.title}
                maxLength={120}
              />
              <Field
                tone="onLight"
                label="Mensagem"
                placeholder="O que os pais precisam saber?"
                value={message}
                onChangeText={setMessage}
                error={errors.message}
                multiline
                maxLength={2000}
              />
              <ChoiceChips label="Prioridade" options={PRIORITIES} value={priority} onChange={setPriority} />
              {!editing && (
                <SwitchRow
                  label="Notificar os pais"
                  hint="Envia uma notificação para todos os aparelhos"
                  value={notify}
                  onChange={setNotify}
                />
              )}
              <Button title={editing ? 'Salvar alterações' : 'Publicar aviso'} onPress={save} loading={saving} />
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.xl, gap: Spacing.lg },
});
