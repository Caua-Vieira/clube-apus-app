import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { EVENT_TYPE_LABEL, EventType, type Event } from '@apus/shared';

import { EventItem } from '@/components/event-item';
import { Header } from '@/components/header';
import { Status } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useFetch } from '@/hooks/use-fetch';

type Filter = EventType | 'all';
const FILTERS: Filter[] = ['all', ...EventType.options];

export default function Schedule() {
  const { data, error, loading, reload } = useFetch<Event[]>('/events');
  const [filter, setFilter] = useState<Filter>('all');
  const events = (data ?? []).filter((e) => filter === 'all' || e.type === filter);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.paper }}>
      <Header overline="AGENDA DO CLUBE" title="Próximos eventos">
        <View style={styles.filters}>
          {FILTERS.map((f) => {
            const active = f === filter;
            return (
              <Pressable
                key={f}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setFilter(f)}
                style={[styles.filter, active && styles.filterActive]}>
                <Text style={[styles.filterText, active && { color: Colors.navy }]}>
                  {f === 'all' ? 'Todos' : EVENT_TYPE_LABEL[f]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Header>
      <FlatList
        data={events}
        keyExtractor={(e) => e.id}
        renderItem={({ item }) => <EventItem event={item} />}
        contentContainerStyle={{ padding: Spacing.xl, gap: Spacing.md }}
        refreshing={loading && !!data}
        onRefresh={reload}
        ListEmptyComponent={
          <Status loading={loading && !data} error={error} empty="Nenhum evento marcado." />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.md },
  filter: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: Colors.navyBorder,
    justifyContent: 'center',
  },
  filterActive: { backgroundColor: Colors.yellow, borderColor: Colors.yellow },
  filterText: { color: Colors.textLightSoft, fontWeight: '600', fontSize: 13 },
});
