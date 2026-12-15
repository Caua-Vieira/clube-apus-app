import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Header } from '@/components/header';
import { SectionTitle } from '@/components/ui';
import { CONTACTS } from '@/constants/club';
import { Colors, Radius, Spacing } from '@/constants/theme';

function openLink(url: string) {
  if (!url) {
    Alert.alert('Contato ainda não configurado', 'A direção ainda vai cadastrar este número.');
    return;
  }
  Linking.openURL(url).catch(() => Alert.alert('Não foi possível abrir o WhatsApp'));
}

export default function Contact() {
  return (
    <ScrollView style={{ backgroundColor: Colors.paper }}>
      <Header overline="FALE COM O CLUBE" title="Contato" />
      <View style={styles.content}>
        <Pressable accessibilityRole="link" onPress={() => openLink(CONTACTS.parentsGroup)} style={styles.group}>
          <Ionicons name="people-outline" size={26} color="#FFFFFF" />
          <View style={{ flex: 1 }}>
            <Text style={styles.groupTitle}>Grupo dos pais</Text>
            <Text style={styles.groupSubtitle}>Avisos gerais e dúvidas</Text>
          </View>
          <Ionicons name="open-outline" size={20} color="#FFFFFF" />
        </Pressable>

        <SectionTitle>Diretoria</SectionTitle>
        {CONTACTS.leadership.map((person) => (
          <View key={person.name} style={styles.person}>
            <View style={styles.initial}>
              <Text style={styles.initialText}>{person.name[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{person.name}</Text>
              <Text style={styles.position}>{person.position}</Text>
            </View>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`Conversar com ${person.name} no WhatsApp`}
              onPress={() => openLink(person.whatsapp ? `https://wa.me/${person.whatsapp}` : '')}
              style={styles.chat}>
              <Ionicons name="logo-whatsapp" size={16} color={Colors.green} />
              <Text style={styles.chatText}>Conversar</Text>
            </Pressable>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.xl, gap: Spacing.md },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.green,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  groupTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  groupSubtitle: { color: '#E6F4EC', fontSize: 13 },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  initial: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialText: { color: Colors.yellow, fontWeight: '800', fontSize: 16 },
  name: { fontSize: 15, fontWeight: '700', color: Colors.text },
  position: { fontSize: 12, color: Colors.textMuted },
  chat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: Radius.sm,
    backgroundColor: '#E6F4EC',
  },
  chatText: { color: '#14683F', fontWeight: '700', fontSize: 13 },
});
