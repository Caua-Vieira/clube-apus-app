import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ContactsResponse } from '@apus/shared';

import { Header } from '@/components/header';
import { Avatar } from '@/components/photo';
import { RegistrationSection } from '@/components/registration-card';
import { SectionTitle, Status } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useFetch } from '@/hooks/use-fetch';
import { formatPhone, whatsappLink } from '@/lib/whatsapp';

export default function Contact() {
  const { data, error, loading, reload } = useFetch<ContactsResponse>('/contacts');
  // Volta à aba com o que a direção acabou de editar.
  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  return (
    <ScrollView
      style={{ backgroundColor: Colors.paper }}
      refreshControl={<RefreshControl refreshing={false} onRefresh={reload} />}>
      <Header overline="FALE COM O CLUBE" title="Contato">
        <Text style={styles.subtitle}>Toque para abrir a conversa no WhatsApp.</Text>
      </Header>
      <View style={styles.content}>
        <Status loading={loading && !data} error={error} />

        {data?.parentsGroupUrl && (
          <Pressable
            accessibilityRole="link"
            onPress={() => Linking.openURL(data.parentsGroupUrl!)}
            style={styles.group}>
            <Ionicons name="people-outline" size={26} color="#FFFFFF" />
            <View style={{ flex: 1 }}>
              <Text style={styles.groupTitle}>Grupo dos pais</Text>
              <Text style={styles.groupSubtitle}>Avisos gerais e dúvidas</Text>
            </View>
            <Ionicons name="logo-whatsapp" size={22} color="#FFFFFF" />
          </Pressable>
        )}

        {data && data.contacts.length > 0 && <SectionTitle>Diretoria</SectionTitle>}
        {data?.contacts.map((person) => (
          <Pressable
            key={person.id}
            accessibilityRole="link"
            accessibilityLabel={`Conversar com ${person.name} no WhatsApp`}
            onPress={() => Linking.openURL(whatsappLink(person.whatsapp))}
            style={({ pressed }) => [styles.person, pressed && { opacity: 0.85 }]}>
            <Avatar name={person.name} photoId={person.photoId} size={56} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.name}>{person.name}</Text>
              <Text style={styles.position}>{person.position}</Text>
              <Text style={styles.phone}>{formatPhone(person.whatsapp)}</Text>
            </View>
            <View style={styles.chat}>
              <Ionicons name="logo-whatsapp" size={22} color={Colors.green} />
            </View>
          </Pressable>
        ))}

        <SectionTitle>Ficha do desbravador</SectionTitle>
        <RegistrationSection />

        {data && !data.parentsGroupUrl && data.contacts.length === 0 && (
          <Status loading={false} error={null} empty="A direção ainda vai cadastrar os contatos." />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  subtitle: { color: Colors.textLightSoft, fontSize: 13, marginTop: 2 },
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
  name: { fontSize: 16, fontWeight: '700', color: Colors.text },
  position: { fontSize: 13, color: Colors.textSecondary },
  phone: { fontSize: 12, color: Colors.textMuted },
  chat: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E6F4EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
