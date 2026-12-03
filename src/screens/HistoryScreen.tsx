import React, { useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MoodCalendar } from '../components/MoodCalendar';
import { useJournal } from '../context/JournalContext';
import { MOOD_META } from '../theme/theme';
import { JournalEntry } from '../types/journal';

interface HistoryScreenProps {
  onOpenCheckIn: (entry?: JournalEntry, targetDate?: string) => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({ onOpenCheckIn }) => {
  const { entries, theme, t, deleteEntry, getHabitLabel } = useJournal();
  const [query, setQuery] = useState('');

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((entry) => {
      if (entry.note.toLowerCase().includes(q)) return true;
      if (entry.date.includes(q)) return true;
      return entry.habitIds.some((id) =>
        getHabitLabel(id).label.toLowerCase().includes(q)
      );
    });
  }, [entries, query, getHabitLabel]);

  const confirmDelete = (entry: JournalEntry) => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(t.history.deleteConfirmMsg)) {
        deleteEntry(entry.id);
      }
      return;
    }
    Alert.alert(t.history.deleteConfirmTitle, t.history.deleteConfirmMsg, [
      { text: t.history.cancel, style: 'cancel' },
      {
        text: t.history.delete,
        style: 'destructive',
        onPress: () => deleteEntry(entry.id),
      },
    ]);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.screenTitle, { color: theme.text }]}>{t.history.title}</Text>

      <MoodCalendar
        entries={entries}
        onSelectDate={(iso, entry) => onOpenCheckIn(entry, iso)}
      />

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder={t.history.searchPlaceholder}
        placeholderTextColor={theme.textMuted}
        style={[
          styles.searchInput,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            color: theme.text,
          },
        ]}
      />

      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        {t.history.allEntries} ({filteredEntries.length})
      </Text>

      {filteredEntries.length === 0 ? (
        <View
          style={[
            styles.emptyBox,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={{ color: theme.textMuted }}>{t.history.empty}</Text>
        </View>
      ) : (
        filteredEntries.map((entry) => {
          const moodMeta = MOOD_META[entry.mood];
          return (
            <View
              key={entry.id}
              style={[
                styles.entryCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View style={styles.cardTop}>
                <View style={styles.dateMoodRow}>
                  <View
                    style={[
                      styles.moodBadge,
                      { backgroundColor: `${moodMeta.color}22` },
                    ]}
                  >
                    <Text style={{ fontSize: 20 }}>{moodMeta.emoji}</Text>
                  </View>
                  <View>
                    <Text style={[styles.dateText, { color: theme.text }]}>
                      {entry.date}
                    </Text>
                    <Text style={[styles.statsText, { color: theme.textMuted }]}>
                      {t.today.mood} {entry.mood}/5 • ⚡{entry.energy}/5 • 🌙{' '}
                      {entry.sleepHours}h
                    </Text>
                  </View>
                </View>

                <View style={styles.actionsRow}>
                  <Pressable
                    onPress={() => onOpenCheckIn(entry)}
                    style={[styles.actionBtn, { backgroundColor: theme.surfaceSoft }]}
                  >
                    <Text style={{ color: theme.textSecondary, fontSize: 12, fontWeight: '700' }}>
                      {t.history.edit}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => confirmDelete(entry)}
                    style={[styles.actionBtn, { backgroundColor: theme.negativeSoft }]}
                  >
                    <Text style={{ color: theme.negative, fontSize: 12, fontWeight: '700' }}>
                      ✕
                    </Text>
                  </Pressable>
                </View>
              </View>

              {entry.habitIds.length > 0 && (
                <View style={styles.chipsWrap}>
                  {entry.habitIds.map((hid) => {
                    const meta = getHabitLabel(hid);
                    return (
                      <View
                        key={hid}
                        style={[styles.chip, { backgroundColor: theme.surfaceSoft }]}
                      >
                        <Text style={[styles.chipText, { color: theme.textSecondary }]}>
                          {meta.emoji} {meta.label}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              )}

              {entry.note ? (
                <Text style={[styles.noteText, { color: theme.textSecondary }]}>
                  {entry.note}
                </Text>
              ) : null}
            </View>
          );
        })
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  screenTitle: { fontSize: 26, fontWeight: '800', marginBottom: 16 },
  searchInput: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 10,
  },
  emptyBox: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  entryCard: {
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateMoodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  moodBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateText: {
    fontSize: 14,
    fontWeight: '800',
  },
  statsText: {
    fontSize: 12,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  actionBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  chip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  noteText: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 10,
  },
});
