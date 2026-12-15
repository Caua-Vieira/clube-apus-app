import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AccessCodeSchema } from '@apus/shared';

import { Header } from '@/components/header';
import { Button, Card, Field, SectionTitle, Status } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useFetch } from '@/hooks/use-fetch';
import { api } from '@/lib/api';
import { fieldErrors } from '@/lib/form';

export default function AccessCodeScreen() {
  const current = useFetch<{ code: string | null }>('/club/access-code');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  function submit() {
    const parsed = AccessCodeSchema.safeParse({ code });
    if (!parsed.success) {
      setError(fieldErrors(parsed.error).code);
      return;
    }
    setError(undefined);

    // Trocar o código derruba a sessão de todos os pais; por isso a confirmação.
    Alert.alert(
      'Trocar o código?',
      `Todos os pais vão precisar entrar de novo com o código ${parsed.data.code}.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Trocar', style: 'destructive', onPress: () => void save(parsed.data.code) },
      ],
    );
  }

  async function save(newCode: string) {
    setSaving(true);
    try {
      await api('/club/access-code', { method: 'PUT', body: { code: newCode } });
      router.back();
    } catch (e) {
      Alert.alert('Não foi possível trocar o código', e instanceof Error ? e.message : undefined);
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView style={{ backgroundColor: Colors.paper }} keyboardShouldPersistTaps="handled">
        <Header withBack overline="PAINEL DA DIREÇÃO" title="Código do clube" />
        <View style={styles.content}>
          <Card>
            <SectionTitle>Código atual</SectionTitle>
            <Status loading={current.loading} error={current.error} />
            {current.data && <Text style={styles.code}>{current.data.code ?? 'Ainda não definido'}</Text>}
          </Card>
          <Field
            tone="onLight"
            label="Novo código"
            placeholder="Ex.: APUS2027"
            autoCapitalize="characters"
            autoCorrect={false}
            value={code}
            onChangeText={setCode}
            error={error}
            maxLength={40}
          />
          <Text style={styles.hint}>
            Use quando o código vazar para fora do clube ou na virada do ano. Quem já entrou com o código antigo
            vai precisar digitar o novo.
          </Text>
          <Button title="Trocar código" onPress={submit} loading={saving} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.xl, gap: Spacing.lg },
  code: { fontSize: 28, fontWeight: '800', letterSpacing: 3, color: Colors.navy, marginTop: Spacing.sm },
  hint: { fontSize: 13, lineHeight: 19, color: Colors.textMuted },
});
