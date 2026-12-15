import { Link } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Field } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useSession } from '@/lib/session';

export default function Welcome() {
  const { signInWithCode } = useSession();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      await signInWithCode(code);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível entrar');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.top}>
            <Image
              source={require('../../assets/images/logo-apus.png')}
              style={styles.logo}
              accessibilityLabel="Escudo do Clube de Desbravadores APUS"
            />
            <Text style={styles.overline}>CLUBE DE DESBRAVADORES</Text>
            <Text style={styles.name}>APUS</Text>
            <Text style={styles.description}>
              Avisos, agenda e a ficha de cadastro, tudo no seu celular.
            </Text>
          </View>

          <View style={styles.form}>
            <Field
              label="Código do clube"
              placeholder="Peça à direção"
              autoCapitalize="characters"
              autoCorrect={false}
              value={code}
              onChangeText={setCode}
              onSubmitEditing={submit}
              returnKeyType="go"
            />
            {error && <Text style={styles.error}>{error}</Text>}
            <Button title="Entrar no app" onPress={submit} loading={submitting} />
            <Link href="/leadership-login" style={styles.link}>
              Acesso da direção
            </Link>
            <Text style={styles.motto}>SEMPRE DESBRAVADOR</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.navy },
  scroll: { flexGrow: 1 },
  top: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.xxl, gap: 6 },
  logo: { width: 140, height: 140, borderRadius: 32, borderWidth: 3, borderColor: Colors.navyBorder, marginBottom: 14 },
  overline: { color: Colors.yellow, fontWeight: '700', fontSize: 12, letterSpacing: 2.4 },
  name: { color: Colors.textLight, fontWeight: '800', fontSize: 48, letterSpacing: 2 },
  description: { color: Colors.textLightSoft, fontSize: 15, textAlign: 'center', lineHeight: 22, marginTop: 6 },
  form: { padding: Spacing.xxl, gap: Spacing.md },
  error: { color: '#FFB4B4', fontSize: 14 },
  link: { color: Colors.textLight, textAlign: 'center', fontSize: 15, fontWeight: '600', padding: Spacing.md },
  motto: { color: Colors.yellow, textAlign: 'center', fontSize: 11, fontWeight: '700', letterSpacing: 2 },
});
