import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useJournal } from '../context/JournalContext';
import { MOOD_META } from '../theme/theme';
import { JournalEntry } from '../types/journal';

interface MoodTrendChartProps {
  entries: JournalEntry[];
}

export const MoodTrendChart: React.FC<MoodTrendChartProps> = ({ entries }) => {
  const { theme, t } = useJournal();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Take up to 14 most recent entries and display chronologically (oldest -> newest)
  const data = [...entries].slice(0, 14).reverse();

  if (data.length === 0) return null;

  const selected = data.find((d) => d.id === selectedId) ?? data[data.length - 1];

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: theme.text }]}>{t.insights.trendTitle}</Text>
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: theme.positive }]} />
            <Text style={[styles.legendText, { color: theme.textMuted }]}>
              {t.insights.moodLegend}
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: theme.primary }]} />
            <Text style={[styles.legendText, { color: theme.textMuted }]}>
              {t.insights.energyLegend}
            </Text>
          </View>
        </View>
      </View>

      {/* Interactive selected day readout */}
      {selected && (
        <View style={[styles.readout, { backgroundColor: theme.surfaceSoft }]}>
          <Text style={[styles.readoutDate, { color: theme.text }]}>
            {MOOD_META[selected.mood].emoji} {selected.date}
          </Text>
          <Text style={[styles.readoutStats, { color: theme.textSecondary }]}>
            {t.today.mood}: <Text style={{ color: MOOD_META[selected.mood].color, fontWeight: '700' }}>{selected.mood}/5</Text>
            {'  •  '}
            {t.today.energy}: <Text style={{ color: theme.primary, fontWeight: '700' }}>{selected.energy}/5</Text>
            {'  •  '}
            🌙 {selected.sleepHours}h
          </Text>
        </View>
      )}

      {/* Bar chart */}
      <View style={styles.chartArea}>
        {data.map((item) => {
          const moodHeight = (item.mood / 5) * 100;
          const energyHeight = (item.energy / 5) * 100;
          const isSelected = selected?.id === item.id;
          const dayNum = item.date.slice(8, 10);

          return (
            <Pressable
              key={item.id}
              onPress={() => setSelectedId(item.id)}
              style={[
                styles.barColumn,
                isSelected && {
                  backgroundColor: theme.surfaceSoft,
                  borderRadius: 8,
                },
              ]}
            >
              <View style={styles.barsPair}>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: `${moodHeight}%`,
                        backgroundColor: MOOD_META[item.mood].color,
                      },
                    ]}
                  />
                </View>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: `${energyHeight}%`,
                        backgroundColor: theme.primary,
                        opacity: 0.85,
                      },
                    ]}
                  />
                </View>
              </View>
              <Text
                style={[
                  styles.dayLabel,
                  { color: isSelected ? theme.text : theme.textMuted },
                ]}
              >
                {dayNum}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    flexWrap: 'wrap',
    gap: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
  },
  legendRow: {
    flexDirection: 'row',
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
  },
  readout: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 14,
    flexWrap: 'wrap',
    gap: 4,
  },
  readoutDate: {
    fontSize: 13,
    fontWeight: '700',
  },
  readoutStats: {
    fontSize: 12,
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 128,
    gap: 2,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  barsPair: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 98,
    gap: 2,
  },
  barTrack: {
    width: 6,
    height: '100%',
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '100%',
    borderRadius: 3,
    minHeight: 6,
  },
  dayLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 6,
  },
});
