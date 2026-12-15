import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Field } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useSession } from '@/lib/session';

export default function LeadershipLogin() {
  const { signInLeadership } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      await signInLeadership(email, password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível entrar');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView behavior="padding" style={styles.content}>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.back}>
          <Text style={styles.backText}>‹ Voltar</Text>
        </Pressable>
        <View style={{ gap: 4 }}>
          <Text style={styles.overline}>PAINEL DA DIREÇÃO</Text>
          <Text style={styles.title}>Entrar</Text>
        </View>
        <Field
          label="E-mail"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          value={email}
          onChangeText={setEmail}
        />
        <Field
          label="Senha"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="current-password"
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={submit}
        />
        {error && <Text style={styles.error}>{error}</Text>}
        <Button title="Entrar" onPress={submit} loading={submitting} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.navy },
  content: { flex: 1, padding: Spacing.xxl, gap: Spacing.lg },
  back: { alignSelf: 'flex-start', paddingVertical: Spacing.sm, minHeight: 44, justifyContent: 'center' },
  backText: { color: Colors.textLight, fontSize: 16, fontWeight: '600' },
  overline: { color: Colors.yellow, fontWeight: '700', fontSize: 11, letterSpacing: 2 },
  title: { color: Colors.textLight, fontWeight: '700', fontSize: 28 },
  error: { color: '#FFB4B4', fontSize: 14 },
});
