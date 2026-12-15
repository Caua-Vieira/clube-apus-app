import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EVENT_TYPE_LABEL, EventInputSchema, EventType, type Event } from '@apus/shared';

import { Header } from '@/components/header';
import { Button, ChoiceChips, Field, Status, SwitchRow } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { api } from '@/lib/api';
import { combineDateTime, maskDate, maskTime, toDateInput, toTimeInput } from '@/lib/dates';
import { fieldErrors } from '@/lib/form';

const TYPES = EventType.options.map((value) => ({ value, label: EVENT_TYPE_LABEL[value] }));

export default function EventForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = !!id;

  const [title, setTitle] = useState('');
  const [type, setType] = useState<EventType>('meeting');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  // Só faz sentido ao publicar; editar não notifica de novo.
  const [notify, setNotify] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    api<Event>(`/events/${id}`)
      .then((e) => {
        setTitle(e.title);
        setType(e.type);
        setLocation(e.location ?? '');
        setDescription(e.description ?? '');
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
      location: location.trim() || undefined,
      description: description.trim() || undefined,
      startsAt: startsAt ?? '',
      endsAt: endsAt ?? undefined,
      notify,
    });

    if (!parsed.success || Object.keys(formErrors).length > 0) {
      setErrors({ ...(parsed.success ? {} : fieldErrors(parsed.error)), ...formErrors });
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      await api(editing ? `/events/${id}` : '/events', { method: editing ? 'PUT' : 'POST', body: parsed.data });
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
              {!editing && (
                <SwitchRow
                  label="Notificar os pais"
                  hint="Envia uma notificação para todos os aparelhos"
                  value={notify}
                  onChange={setNotify}
                />
              )}
              <Button title={editing ? 'Salvar alterações' : 'Publicar evento'} onPress={save} loading={saving} />
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.xl, gap: Spacing.lg },
  groupLabel: { fontSize: 15, fontWeight: '700', color: Colors.text },
  row: { flexDirection: 'row', gap: Spacing.md },
  error: { color: Colors.red, fontSize: 13 },
});
