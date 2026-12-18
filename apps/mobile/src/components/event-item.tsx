import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { EVENT_TYPE_LABEL, type Event, type EventType } from '@apus/shared';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { audienceTag } from '@/lib/audience';
import { dateTime, dayOfMonth, weekday } from '@/lib/dates';
import { useSession } from '@/lib/session';

const TYPE_COLORS: Record<EventType, { text: string; background: string }> = {
  meeting: { text: Colors.blue, background: Colors.cardSoft },
  event: { text: Colors.red, background: '#FBEAEA' },
  campout: { text: Colors.gold, background: '#FFF6DB' },
};

export function EventItem({ event }: { event: Event }) {
  const color = TYPE_COLORS[event.type];
  const { session } = useSession();
  // Só a direção, que vê tudo, precisa saber para quem cada evento é.
  const tag = session?.role === 'leadership' ? audienceTag(event.audience) : null;
  return (
    <Link href={{ pathname: '/event/[id]', params: { id: event.id } }} asChild>
      <Pressable accessibilityRole="link" style={styles.item}>
        <View style={[styles.date, { backgroundColor: color.background }]}>
          <Text style={[styles.weekday, { color: color.text }]}>{weekday(event.startsAt)}</Text>
          <Text style={[styles.day, { color: color.text }]}>{dayOfMonth(event.startsAt)}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.type, { color: color.text }]}>{[EVENT_TYPE_LABEL[event.type], tag].filter(Boolean).join(' · ')}</Text>
          <Text style={styles.title}>{event.title}</Text>
          <Text style={styles.info}>
            {[event.location, dateTime(event.startsAt)].filter(Boolean).join(' · ')}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    backgroundColor: Colors.card,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  date: { width: 56, height: 60, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  weekday: { fontSize: 11, fontWeight: '700' },
  day: { fontSize: 22, fontWeight: '800' },
  type: { fontSize: 11, fontWeight: '700' },
  title: { fontSize: 15, fontWeight: '700', color: Colors.text },
  info: { fontSize: 12, color: Colors.textMuted },
});
