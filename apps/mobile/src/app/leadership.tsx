import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Header } from '@/components/header';
import { Button, Card, SectionTitle, Status } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useFetch } from '@/hooks/use-fetch';
import { useSession } from '@/lib/session';

/**
 * Leadership panel. For now it shows who is signed in and the club access code.
 * Creating announcements and events comes in upcoming branches.
 */
export default function LeadershipPanel() {
  const { session, signOut } = useSession();
  const accessCode = useFetch<{ code: string | null }>('/club/access-code');

  return (
    <ScrollView style={{ backgroundColor: Colors.paper }}>
      <Header withLogo overline="PAINEL DA DIREÇÃO" title={`Olá, ${session?.user?.name ?? 'direção'}`} />
      <View style={styles.content}>
        <Card>
          <SectionTitle>Código do clube</SectionTitle>
          <Status loading={accessCode.loading} error={accessCode.error} />
          {accessCode.data && (
            <Text style={styles.code}>{accessCode.data.code ?? 'Ainda não definido'}</Text>
          )}
          <Text style={styles.hint}>Divulgue este código aos pais para eles entrarem no app.</Text>
        </Card>
        <Button title="Voltar ao app" onPress={() => router.back()} />
        <Button title="Sair da conta" variant="outline" onPress={signOut} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.xl, gap: Spacing.md },
  code: { fontSize: 28, fontWeight: '800', letterSpacing: 3, color: Colors.navy, marginTop: Spacing.sm },
  hint: { fontSize: 13, color: Colors.textMuted, marginTop: Spacing.sm },
});
