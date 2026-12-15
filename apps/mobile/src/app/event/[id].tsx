import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EVENT_TYPE_LABEL, type Event } from '@apus/shared';

import { Card, SectionTitle, Status } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useFetch } from '@/hooks/use-fetch';
import { dateTime } from '@/lib/dates';

export default function EventDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: event, error, loading } = useFetch<Event>(`/events/${id}`);
  const { top } = useSafeAreaInsets();

  return (
    <ScrollView style={{ backgroundColor: Colors.paper }}>
      <View style={[styles.top, { paddingTop: top + Spacing.md }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={() => router.back()} style={styles.back}>
          <Ionicons name="chevron-back" size={22} color={Colors.textLight} />
        </Pressable>
        {event && (
          <>
            <Text style={styles.type}>{EVENT_TYPE_LABEL[event.type].toUpperCase()}</Text>
            <Text style={styles.title}>{event.title}</Text>
            <InfoRow
              icon="calendar-outline"
              text={`${dateTime(event.startsAt)}${event.endsAt ? ` até ${dateTime(event.endsAt)}` : ''}`}
            />
            {event.location && <InfoRow icon="location-outline" text={event.location} />}
          </>
        )}
      </View>

      <View style={styles.content}>
        <Status loading={loading} error={error} />
        {event?.description && (
          <Card>
            <Text style={styles.description}>{event.description}</Text>
          </Card>
        )}
        {event && event.attachments.length > 0 && (
          <>
            <SectionTitle>Documentos do evento</SectionTitle>
            {event.attachments.map((attachment) => (
              <Pressable key={attachment.id} accessibilityRole="link" onPress={() => Linking.openURL(attachment.url)}>
                <Card style={styles.attachment}>
                  <Ionicons name="document-text-outline" size={22} color={Colors.red} />
                  <Text style={{ flex: 1, fontWeight: '600', color: Colors.text }}>{attachment.name}</Text>
                  <Ionicons name="download-outline" size={20} color={Colors.blue} />
                </Card>
              </Pressable>
            ))}
          </>
        )}
      </View>
    </ScrollView>
  );
}

function InfoRow({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={18} color={Colors.yellow} />
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { backgroundColor: Colors.navy, paddingHorizontal: Spacing.xl, paddingBottom: Spacing.xxl, gap: Spacing.sm },
  back: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.navy2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  type: { color: Colors.yellow, fontWeight: '800', fontSize: 11, letterSpacing: 1.6 },
  title: { color: Colors.textLight, fontWeight: '800', fontSize: 26 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  infoText: { color: Colors.textLightSoft, fontSize: 14, flexShrink: 1 },
  content: { padding: Spacing.xl, gap: Spacing.md },
  description: { fontSize: 15, lineHeight: 22, color: Colors.textSecondary },
  attachment: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
});
