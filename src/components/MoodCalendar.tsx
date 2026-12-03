import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useJournal } from '../context/JournalContext';
import { MOOD_META } from '../theme/theme';
import { JournalEntry } from '../types/journal';

interface MoodCalendarProps {
  entries: JournalEntry[];
  onSelectDate: (isoDate: string, entry?: JournalEntry) => void;
}

export const MoodCalendar: React.FC<MoodCalendarProps> = ({ entries, onSelectDate }) => {
  const { theme, t } = useJournal();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0..11

  const entryMap = useMemo(() => {
    const m = new Map<string, JournalEntry>();
    for (const e of entries) m.set(e.date, e);
    return m;
  }, [entries]);

  const cells = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Mon = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const list: Array<{ day: number | null; iso?: string }> = [];
    for (let i = 0; i < startOffset; i++) list.push({ day: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      list.push({ day: d, iso });
    }
    return list;
  }, [year, month]);

  const changeMonth = (delta: number) => {
    const next = new Date(year, month + delta, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth());
  };

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.monthHeader}>
        <Pressable
          onPress={() => changeMonth(-1)}
          style={[styles.navBtn, { backgroundColor: theme.surfaceSoft }]}
        >
          <Text style={{ color: theme.text, fontWeight: '700' }}>‹</Text>
        </Pressable>
        <Text style={[styles.monthTitle, { color: theme.text }]}>
          {t.months[month]} {year}
        </Text>
        <Pressable
          onPress={() => changeMonth(1)}
          style={[styles.navBtn, { backgroundColor: theme.surfaceSoft }]}
        >
          <Text style={{ color: theme.text, fontWeight: '700' }}>›</Text>
        </Pressable>
      </View>

      <View style={styles.weekHeader}>
        {t.weekdaysShort.map((d) => (
          <Text key={d} style={[styles.weekLabel, { color: theme.textMuted }]}>
            {d}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((cell, idx) => {
          if (cell.day === null || !cell.iso) {
            return <View key={`empty-${idx}`} style={styles.cell} />;
          }
          const entry = entryMap.get(cell.iso);
          const color = entry ? MOOD_META[entry.mood].color : theme.surfaceSoft;
          return (
            <Pressable
              key={cell.iso}
              onPress={() => onSelectDate(cell.iso!, entry)}
              style={[
                styles.cell,
                styles.dayBox,
                {
                  backgroundColor: entry ? `${color}30` : theme.surfaceSoft,
                  borderColor: entry ? color : 'transparent',
                },
              ]}
            >
              <Text
                style={[
                  styles.dayNum,
                  { color: entry ? theme.text : theme.textMuted },
                ]}
              >
                {cell.day}
              </Text>
              {entry && <Text style={styles.miniEmoji}>{MOOD_META[entry.mood].emoji}</Text>}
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
    marginBottom: 16,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  weekHeader: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '14.28%',
    aspectRatio: 1,
    padding: 2,
  },
  dayBox: {
    borderRadius: 10,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNum: {
    fontSize: 11,
    fontWeight: '700',
  },
  miniEmoji: {
    fontSize: 12,
    marginTop: 1,
  },
});
