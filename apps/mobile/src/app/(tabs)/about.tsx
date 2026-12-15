import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Header } from '@/components/header';
import { Card, SectionTitle } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';

/**
 * Static content for now. Later it can come from the API, so leadership can
 * update it without shipping a new app version.
 */
export default function About() {
  return (
    <ScrollView style={{ backgroundColor: Colors.paper }}>
      <Header withLogo overline="SOBRE O CLUBE" title="Clube APUS">
        <Text style={styles.subtitle}>São Roque/SP · Sempre Desbravador</Text>
      </Header>
      <View style={styles.content}>
        <Card>
          <SectionTitle>Nossa história</SectionTitle>
          <Text style={styles.text}>[Ano de fundação, como o clube nasceu e o que o nome APUS significa.]</Text>
        </Card>
        <Card>
          <SectionTitle>Nosso último ano</SectionTitle>
          <Text style={styles.text}>[Destaques do ano: Campori, arrecadações, Prêmio APUS...]</Text>
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  subtitle: { color: Colors.textLightSoft, fontSize: 13, marginTop: 2 },
  content: { padding: Spacing.xl, gap: Spacing.md },
  text: { fontSize: 14, lineHeight: 21, color: Colors.textSecondary, marginTop: Spacing.sm },
});
