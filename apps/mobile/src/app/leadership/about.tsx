import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AboutInputSchema, MAX_ABOUT_PHOTOS, type About } from '@apus/shared';

import { Header } from '@/components/header';
import { GalleryInput } from '@/components/photo-input';
import { Button, Field, SectionTitle, Status } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { api } from '@/lib/api';
import { fieldErrors } from '@/lib/form';

export default function AboutForm() {
  const [foundedYear, setFoundedYear] = useState('');
  const [history, setHistory] = useState('');
  const [lastYear, setLastYear] = useState('');
  const [photoIds, setPhotoIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<About>('/club/about')
      .then((a) => {
        setFoundedYear(a.foundedYear ? String(a.foundedYear) : '');
        setHistory(a.history);
        setLastYear(a.lastYear);
        setPhotoIds(a.photoIds);
      })
      .catch((e) => setLoadError(e instanceof Error ? e.message : 'Erro ao carregar'))
      .finally(() => setLoading(false));
  }, []);

  async function save() {
    const parsed = AboutInputSchema.safeParse({
      foundedYear: foundedYear ? Number(foundedYear) : null,
      history,
      lastYear,
      photoIds,
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await api('/club/about', { method: 'PUT', body: parsed.data });
      router.back();
    } catch (e) {
      Alert.alert('Não foi possível salvar', e instanceof Error ? e.message : undefined);
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView style={{ backgroundColor: Colors.paper }} keyboardShouldPersistTaps="handled">
        <Header withBack overline="PAINEL DA DIREÇÃO" title="Sobre o clube" />
        <View style={styles.content}>
          <Status loading={loading} error={loadError} />
          {!loading && !loadError && (
            <>
              <View style={{ gap: Spacing.sm }}>
                <SectionTitle>Fotos</SectionTitle>
                <Text style={styles.hint}>
                  Até {MAX_ABOUT_PHOTOS} fotos, mostradas no topo da aba Sobre. As alterações valem ao salvar.
                </Text>
                <GalleryInput photoIds={photoIds} max={MAX_ABOUT_PHOTOS} onChange={setPhotoIds} />
                {errors.photoIds && <Text style={styles.error}>{errors.photoIds}</Text>}
              </View>
              <Field
                tone="onLight"
                label="Ano de fundação"
                placeholder="Ex.: 2015"
                keyboardType="number-pad"
                value={foundedYear}
                onChangeText={(t) => setFoundedYear(t.replace(/\D/g, '').slice(0, 4))}
                error={errors.foundedYear}
              />
              <Field
                tone="onLight"
                label="Nossa história"
                placeholder="Como o clube nasceu, o que o nome APUS significa..."
                value={history}
                onChangeText={setHistory}
                error={errors.history}
                multiline
                maxLength={4000}
              />
              <Field
                tone="onLight"
                label="Nosso último ano"
                placeholder="Destaques do ano: Campori, arrecadações, Prêmio APUS..."
                value={lastYear}
                onChangeText={setLastYear}
                error={errors.lastYear}
                multiline
                maxLength={4000}
              />
              <Button title="Salvar" onPress={save} loading={saving} />
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.xl, gap: Spacing.lg },
  hint: { fontSize: 13, lineHeight: 19, color: Colors.textMuted },
  error: { color: Colors.red, fontSize: 13 },
});
