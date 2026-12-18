import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  ATTACHMENT_MAX_PER_EVENT,
  EVENT_TYPE_LABEL,
  EventInputSchema,
  EventType,
  type Audience,
  type Event,
  type EventAttachment,
} from '@apus/shared';

import { useConfirm } from '@/components/confirm-dialog/use-confirm';
import { Header } from '@/components/header';
import { Button, ChoiceChips, Field, Status } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { api } from '@/lib/api';
import { AUDIENCE_OPTIONS } from '@/lib/audience';
import { attachmentLabel, formatSize, pickAttachment, type PendingAttachment } from '@/lib/attachments';
import { combineDateTime, maskDate, maskTime, toDateInput, toTimeInput } from '@/lib/dates';
import { fieldErrors } from '@/lib/form';

const TYPES = EventType.options.map((value) => ({ value, label: EVENT_TYPE_LABEL[value] }));

export default function EventForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = !!id;

  const [title, setTitle] = useState('');
  const [type, setType] = useState<EventType>('meeting');
  const [audience, setAudience] = useState<Audience>('all');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<EventAttachment[]>([]);
  const [pending, setPending] = useState<PendingAttachment[]>([]);
  const confirm = useConfirm();

  useEffect(() => {
    if (!id) return;
    api<Event>(`/events/${id}`)
      .then((e) => {
        setTitle(e.title);
        setType(e.type);
        setAudience(e.audience);
        setLocation(e.location ?? '');
        setDescription(e.description ?? '');
        setSaved(e.attachments);
        setStartDate(toDateInput(e.startsAt));
        setStartTime(toTimeInput(e.startsAt));
        if (e.endsAt) {
          setEndDate(toDateInput(e.endsAt));
          setEndTime(toTimeInput(e.endsAt));
        }
      })
      .catch((e) => setLoadError(e instanceof Error ? e.message : 'Erro ao carregar'))
      .finally(() => setLoading(false));
  }, [id]);

  async function addFile() {
    if (saved.length + pending.length >= ATTACHMENT_MAX_PER_EVENT) {
      Alert.alert('Limite de arquivos', `Cada evento aceita até ${ATTACHMENT_MAX_PER_EVENT} arquivos.`);
      return;
    }
    try {
      const file = await pickAttachment();
      if (file) setPending((list) => [...list, file]);
    } catch (e) {
      Alert.alert('Não foi possível adicionar', e instanceof Error ? e.message : undefined);
    }
  }

  async function removeSaved(file: EventAttachment) {
    const ok = await confirm({
      title: 'Remover arquivo?',
      message: `"${file.name}" deixa de aparecer no evento.`,
      confirmLabel: 'Remover',
      danger: true,
      icon: 'trash-outline',
    });
    if (!ok) return;
    try {
      await api(`/attachments/${file.id}`, { method: 'DELETE' });
      setSaved((list) => list.filter((f) => f.id !== file.id));
    } catch (e) {
      Alert.alert('Não foi possível remover', e instanceof Error ? e.message : undefined);
    }
  }

  async function save() {
    const formErrors: Record<string, string> = {};

    const startsAt = combineDateTime(startDate, startTime);
    if (!startsAt) formErrors.startsAt = 'Informe a data (DD/MM/AAAA) e a hora (HH:MM) de início';

    // O fim é opcional, mas se começar a preencher precisa estar completo.
    const hasEnd = !!(endDate || endTime);
    const endsAt = hasEnd ? combineDateTime(endDate, endTime) : null;
    if (hasEnd && !endsAt) formErrors.endsAt = 'Complete a data e a hora de fim, ou deixe as duas em branco';

    const parsed = EventInputSchema.safeParse({
      title,
      type,
      audience,
      location: location.trim() || undefined,
      description: description.trim() || undefined,
      startsAt: startsAt ?? '',
      endsAt: endsAt ?? undefined,
    });

    if (!parsed.success || Object.keys(formErrors).length > 0) {
      setErrors({ ...(parsed.success ? {} : fieldErrors(parsed.error)), ...formErrors });
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const event = await api<Event>(editing ? `/events/${id}` : '/events', {
        method: editing ? 'PUT' : 'POST',
        body: parsed.data,
      });

      // Os arquivos sobem depois do evento salvo; os que falharem ficam na lista para tentar de novo.
      const failed: PendingAttachment[] = [];
      for (const file of pending) {
        try {
          await api('/attachments', {
            method: 'POST',
            body: { eventId: event.id, name: file.name, mimeType: file.mimeType, base64: file.base64 },
          });
        } catch {
          failed.push(file);
        }
      }

      if (failed.length === 0) {
        router.back();
        return;
      }
      Alert.alert(
        'Evento salvo, mas faltou arquivo',
        `${failed.length === 1 ? 'Um arquivo não foi enviado' : `${failed.length} arquivos não foram enviados`}. Toque em Salvar para tentar de novo.`,
      );
      setPending(failed);
      void api<Event>(`/events/${event.id}`).then((e) => setSaved(e.attachments)).catch(() => undefined);
      if (!editing) router.replace({ pathname: '/leadership/event', params: { id: event.id } });
    } catch (e) {
      Alert.alert('Não foi possível salvar', e instanceof Error ? e.message : undefined);
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <ScrollView style={{ backgroundColor: Colors.paper }} keyboardShouldPersistTaps="handled">
        <Header withBack overline="PAINEL DA DIREÇÃO" title={editing ? 'Editar evento' : 'Novo evento'} />
        <View style={styles.content}>
          <Status loading={loading} error={loadError} />
          {!loading && !loadError && (
            <>
              <Field
                tone="onLight"
                label="Título"
                placeholder="Ex.: Reunião do clube"
                value={title}
                onChangeText={setTitle}
                error={errors.title}
                maxLength={120}
              />
              <ChoiceChips label="Tipo" options={TYPES} value={type} onChange={setType} />
              <ChoiceChips label="Para quem" options={AUDIENCE_OPTIONS} value={audience} onChange={setAudience} />
              <Text style={styles.hint}>A direção sempre vê tudo. Os documentos seguem o mesmo público do evento.</Text>

              <View style={{ gap: 6 }}>
                <Text style={styles.groupLabel}>Início</Text>
                <View style={styles.row}>
                  <View style={{ flex: 3 }}>
                    <Field
                      tone="onLight"
                      label="Data"
                      placeholder="DD/MM/AAAA"
                      keyboardType="number-pad"
                      value={startDate}
                      onChangeText={(t) => setStartDate(maskDate(t))}
                    />
                  </View>
                  <View style={{ flex: 2 }}>
                    <Field
                      tone="onLight"
                      label="Hora"
                      placeholder="HH:MM"
                      keyboardType="number-pad"
                      value={startTime}
                      onChangeText={(t) => setStartTime(maskTime(t))}
                    />
                  </View>
                </View>
                {errors.startsAt && <Text style={styles.error}>{errors.startsAt}</Text>}
              </View>

              <View style={{ gap: 6 }}>
                <Text style={styles.groupLabel}>Fim (opcional)</Text>
                <View style={styles.row}>
                  <View style={{ flex: 3 }}>
                    <Field
                      tone="onLight"
                      label="Data"
                      placeholder="DD/MM/AAAA"
                      keyboardType="number-pad"
                      value={endDate}
                      onChangeText={(t) => setEndDate(maskDate(t))}
                    />
                  </View>
                  <View style={{ flex: 2 }}>
                    <Field
                      tone="onLight"
                      label="Hora"
                      placeholder="HH:MM"
                      keyboardType="number-pad"
                      value={endTime}
                      onChangeText={(t) => setEndTime(maskTime(t))}
                    />
                  </View>
                </View>
                {errors.endsAt && <Text style={styles.error}>{errors.endsAt}</Text>}
              </View>

              <Field
                tone="onLight"
                label="Local (opcional)"
                placeholder="Ex.: Igreja"
                value={location}
                onChangeText={setLocation}
                error={errors.location}
                maxLength={200}
              />
              <Field
                tone="onLight"
                label="Descrição (opcional)"
                placeholder="Uniforme, o que levar, horário de saída..."
                value={description}
                onChangeText={setDescription}
                error={errors.description}
                multiline
                maxLength={2000}
              />
              <View style={{ gap: Spacing.sm }}>
                <Text style={styles.groupLabel}>Documentos (opcional)</Text>
                <Text style={styles.hint}>PDF ou imagem de até 3 MB, como a autorização de saída ou a lista de materiais.</Text>
                {saved.map((file) => (
                  <FileRow key={file.id} name={file.name} detail={`${attachmentLabel(file.mimeType)} · ${formatSize(file.size)}`} onRemove={() => removeSaved(file)} />
                ))}
                {pending.map((file, i) => (
                  <FileRow
                    key={`${file.name}${i}`}
                    name={file.name}
                    detail={`${attachmentLabel(file.mimeType)} · ${formatSize(file.size)} · será enviado ao salvar`}
                    onRemove={() => setPending((list) => list.filter((_, j) => j !== i))}
                  />
                ))}
                <Button title="Adicionar arquivo" variant="outline" onPress={addFile} />
              </View>
              <Button title={editing ? 'Salvar alterações' : 'Publicar evento'} onPress={save} loading={saving} />
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function FileRow({ name, detail, onRemove }: { name: string; detail: string; onRemove: () => void }) {
  return (
    <View style={styles.file}>
      <Ionicons name="document-attach-outline" size={22} color={Colors.blue} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '600', color: Colors.text }} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.hint}>{detail}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Remover ${name}`} onPress={onRemove} hitSlop={10}>
        <Ionicons name="close-circle" size={22} color={Colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  hint: { fontSize: 12, color: Colors.textMuted },
  file: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: Spacing.md,
  },
  content: { padding: Spacing.xl, gap: Spacing.lg },
  groupLabel: { fontSize: 15, fontWeight: '700', color: Colors.text },
  row: { flexDirection: 'row', gap: Spacing.md },
  error: { color: Colors.red, fontSize: 13 },
});
