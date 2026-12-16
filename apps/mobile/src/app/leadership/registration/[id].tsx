import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  REGISTRATION_STEPS,
  SIGNATURE_FIELDS,
  detailKey,
  type FormField,
  type RegistrationDetail,
} from '@apus/shared';

import { Header } from '@/components/header';
import { Button, Card, SectionTitle, Status } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useFetch } from '@/hooks/use-fetch';
import { dateTime } from '@/lib/dates';
import { downloadPdf, pdfFileName } from '@/lib/download';

function answer(values: RegistrationDetail['values'], field: FormField): { text: string; alert: boolean } {
  const raw = values[field.key];
  if (field.kind === 'yesno') {
    const detail = values[detailKey(field.key)];
    if (raw === 'Sim') return { text: typeof detail === 'string' && detail ? `Sim - ${detail}` : 'Sim', alert: true };
    return { text: typeof raw === 'string' ? raw : '', alert: false };
  }
  if (Array.isArray(raw)) return { text: raw.length ? raw.join(', ') : 'Nenhuma', alert: raw.length > 0 };
  return { text: typeof raw === 'string' ? raw : '', alert: false };
}

// Leitura das fichas dentro do app, para conferir antes de lançar no SGC.
export default function RegistrationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, loading } = useFetch<RegistrationDetail>(`/registrations/${id}`);
  const [downloading, setDownloading] = useState(false);

  async function download() {
    if (!data) return;
    setDownloading(true);
    try {
      await downloadPdf(`/registrations/${data.id}/pdf`, pdfFileName('fichas', data.fullName));
    } catch (e) {
      Alert.alert('Não foi possível baixar', e instanceof Error ? e.message : undefined);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <ScrollView style={{ backgroundColor: Colors.paper }}>
      <Header withBack overline="FICHAS RECEBIDAS" title={data?.fullName ?? 'Ficha'} />
      <View style={styles.content}>
        <Status loading={loading && !data} error={error} />
        {data && (
          <>
            <Text style={styles.meta}>
              Enviada em {dateTime(data.createdAt)} por {data.guardianName || 'responsável'}
            </Text>
            <Button title="Baixar PDF" onPress={download} loading={downloading} />

            {REGISTRATION_STEPS.map((step) => (
              <View key={step.id} style={{ gap: Spacing.md }}>
                <SectionTitle>{step.title}</SectionTitle>
                {step.sections.map((section) => (
                  <Card key={section.title} style={{ gap: Spacing.md }}>
                    <Text style={styles.section}>{section.title}</Text>
                    {section.fields.map((field) => {
                      const { text, alert } = answer(data.values, field);
                      return (
                        <View key={field.key}>
                          <Text style={styles.label}>{field.label}</Text>
                          <Text style={[styles.value, alert && { color: Colors.red, fontWeight: '700' }]}>{text || '-'}</Text>
                        </View>
                      );
                    })}
                  </Card>
                ))}
              </View>
            ))}

            <SectionTitle>Assinatura</SectionTitle>
            <Card style={{ gap: Spacing.sm }}>
              <Text style={styles.value}>
                {String(data.values[SIGNATURE_FIELDS.guardianName] ?? '')} - CPF {String(data.values[SIGNATURE_FIELDS.guardianCpf] ?? '')}
              </Text>
              <Text style={styles.label}>
                {String(data.values[SIGNATURE_FIELDS.place] ?? '')}. A assinatura desenhada vai no PDF.
              </Text>
            </Card>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.xl, gap: Spacing.md, paddingBottom: Spacing.xxl },
  meta: { fontSize: 13, color: Colors.textMuted },
  section: { fontSize: 13, fontWeight: '800', color: Colors.gold, letterSpacing: 0.5, textTransform: 'uppercase' },
  label: { fontSize: 12, color: Colors.textMuted },
  value: { fontSize: 15, color: Colors.text },
});
