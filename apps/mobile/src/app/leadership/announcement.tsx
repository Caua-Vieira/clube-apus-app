import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AnnouncementInputSchema, type Announcement, type AnnouncementPriority, type Audience } from '@apus/shared';

import { Header } from '@/components/header';
import { Button, ChoiceChips, Field, Status } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { api } from '@/lib/api';
import { AUDIENCE_OPTIONS } from '@/lib/audience';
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
  const [audience, setAudience] = useState<Audience>('all');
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
        setAudience(a.audience);
      })
      .catch((e) => setLoadError(e instanceof Error ? e.message : 'Erro ao carregar'))
      .finally(() => setLoading(false));
  }, [id]);

  async function save() {
    const parsed = AnnouncementInputSchema.safeParse({ title, message, priority, audience });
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
              <ChoiceChips label="Para quem" options={AUDIENCE_OPTIONS} value={audience} onChange={setAudience} />
              <Text style={styles.hint}>A direção sempre vê tudo. Diretoria e responsáveis veem só o que é deles e o que é de todos.</Text>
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
  hint: { fontSize: 12, color: Colors.textMuted, marginTop: -Spacing.sm },
});
