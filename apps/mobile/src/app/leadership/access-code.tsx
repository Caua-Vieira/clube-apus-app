import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AccessCodeSchema } from '@apus/shared';

import { Header } from '@/components/header';
import { Button, Card, ChoiceChips, Field, SectionTitle, Status } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useFetch } from '@/hooks/use-fetch';
import { api } from '@/lib/api';
import { fieldErrors } from '@/lib/form';

type Kind = 'guardians' | 'board';

const KINDS: { value: Kind; label: string }[] = [
  { value: 'guardians', label: 'Responsáveis' },
  { value: 'board', label: 'Diretoria' },
];

const COPY: Record<Kind, { path: string; who: string; hint: string }> = {
  guardians: {
    path: '/club/access-code',
    who: 'Todos os responsáveis',
    hint: 'Use quando o código vazar para fora do clube ou na virada do ano. Quem já entrou com o código antigo vai precisar digitar o novo.',
  },
  board: {
    path: '/club/board-access-code',
    who: 'Toda a diretoria',
    hint: 'Troque quando alguém sair da diretoria ou na virada do ano. Este código mostra também o que é só da diretoria; não o passe aos responsáveis.',
  },
};

export default function AccessCodeScreen() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const [kind, setKind] = useState<Kind>(params.kind === 'board' ? 'board' : 'guardians');
  const copy = COPY[kind];

  const current = useFetch<{ code: string | null }>(copy.path);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  function changeKind(next: Kind) {
    setKind(next);
    setCode('');
    setError(undefined);
  }

  function submit() {
    const parsed = AccessCodeSchema.safeParse({ code });
    if (!parsed.success) {
      setError(fieldErrors(parsed.error).code);
      return;
    }
    setError(undefined);

    // Trocar o código derruba a sessão de todo o público dele; por isso a confirmação.
    Alert.alert(
      'Trocar o código?',
      `${copy.who} vão precisar entrar de novo com o código ${parsed.data.code}.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Trocar', style: 'destructive', onPress: () => void save(parsed.data.code) },
      ],
    );
  }

  async function save(newCode: string) {
    setSaving(true);
    try {
      await api(copy.path, { method: 'PUT', body: { code: newCode } });
      router.back();
    } catch (e) {
      Alert.alert('Não foi possível trocar o código', e instanceof Error ? e.message : undefined);
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <ScrollView style={{ backgroundColor: Colors.paper }} keyboardShouldPersistTaps="handled">
        <Header withBack overline="PAINEL DA DIREÇÃO" title="Códigos de acesso" />
        <View style={styles.content}>
          <ChoiceChips label="Código de" options={KINDS} value={kind} onChange={changeKind} />
          <Card>
            <SectionTitle>Código atual</SectionTitle>
            <Status loading={current.loading} error={current.error} />
            {!current.loading && current.data && (
              <Text style={styles.code}>{current.data.code ?? 'Ainda não definido'}</Text>
            )}
          </Card>
          <Field
            tone="onLight"
            label="Novo código"
            placeholder={kind === 'board' ? 'Ex.: DIRETORIA27' : 'Ex.: APUS2027'}
            autoCapitalize="characters"
            autoCorrect={false}
            value={code}
            onChangeText={setCode}
            error={error}
            maxLength={40}
          />
          <Text style={styles.hint}>{copy.hint}</Text>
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
