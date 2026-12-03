import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useJournal } from '../context/JournalContext';
import { getTodayISO } from '../engine/correlations';
import { ENERGY_META, MOOD_META } from '../theme/theme';
import {
  EnergyLevel,
  HabitCategory,
  JournalEntry,
  MoodLevel,
} from '../types/journal';

interface QuickCheckInModalProps {
  visible: boolean;
  editingEntry?: JournalEntry | null;
  targetDate?: string;
  onClose: () => void;
}

const CATEGORIES_ORDER: HabitCategory[] = ['body', 'mind', 'social', 'work', 'triggers'];

export const QuickCheckInModal: React.FC<QuickCheckInModalProps> = ({
  visible,
  editingEntry,
  targetDate,
  onClose,
}) => {
  const { habits, settings, theme, t, upsertEntry } = useJournal();

  const [mood, setMood] = useState<MoodLevel>(4);
  const [energy, setEnergy] = useState<EnergyLevel>(3);
  const [sleepHours, setSleepHours] = useState<number>(7.5);
  const [selectedHabits, setSelectedHabits] = useState<string[]>([]);
  const [note, setNote] = useState<string>('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if (editingEntry) {
      setMood(editingEntry.mood);
      setEnergy(editingEntry.energy);
      setSleepHours(editingEntry.sleepHours);
      setSelectedHabits(editingEntry.habitIds);
      setNote(editingEntry.note);
    } else {
      setMood(4);
      setEnergy(3);
      setSleepHours(7.5);
      setSelectedHabits([]);
      setNote('');
    }
  }, [visible, editingEntry]);

  const triggerLightHaptic = () => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
  };

  const toggleHabit = (id: string) => {
    triggerLightHaptic();
    setSelectedHabits((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const adjustSleep = (delta: number) => {
    triggerLightHaptic();
    setSleepHours((prev) => {
      const next = Math.round((prev + delta) * 2) / 2;
      return Math.max(2, Math.min(14, next));
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await upsertEntry({
        id: editingEntry?.id,
        date: editingEntry?.date ?? targetDate ?? getTodayISO(),
        mood,
        energy,
        sleepHours,
        habitIds: selectedHabits,
        note: note.trim(),
      });
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const dateLabel = editingEntry?.date ?? targetDate ?? getTodayISO();

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.backdrop, { backgroundColor: theme.overlay }]}
      >
        <View style={[styles.sheet, { backgroundColor: theme.background, borderColor: theme.border }]}>
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <View>
              <Text style={[styles.title, { color: theme.text }]}>
                {editingEntry ? t.checkIn.editTitle : t.checkIn.title}
              </Text>
              <Text style={[styles.dateSub, { color: theme.textMuted }]}>{dateLabel}</Text>
            </View>
            <Pressable onPress={onClose} style={[styles.closeBtn, { backgroundColor: theme.surfaceSoft }]}>
              <Text style={{ color: theme.textSecondary, fontWeight: '600' }}>✕</Text>
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* 1. Mood */}
            <Text style={[styles.sectionLabel, { color: theme.text }]}>{t.checkIn.stepMood}</Text>
            <View style={styles.ratingRow}>
              {([1, 2, 3, 4, 5] as MoodLevel[]).map((level) => {
                const meta = MOOD_META[level];
                const active = mood === level;
                return (
                  <Pressable
                    key={level}
                    onPress={() => {
                      triggerLightHaptic();
                      setMood(level);
                    }}
                    style={[
                      styles.ratingItem,
                      {
                        backgroundColor: active ? `${meta.color}24` : theme.surface,
                        borderColor: active ? meta.color : theme.border,
                      },
                    ]}
                  >
                    <Text style={styles.emojiLarge}>{meta.emoji}</Text>
                    <Text
                      style={[
                        styles.ratingText,
                        { color: active ? meta.color : theme.textSecondary },
                      ]}
                      numberOfLines={1}
                    >
                      {settings.language === 'pl' ? meta.labelPl : meta.labelEn}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* 2. Energy */}
            <Text style={[styles.sectionLabel, { color: theme.text }]}>{t.checkIn.stepEnergy}</Text>
            <View style={styles.ratingRow}>
              {([1, 2, 3, 4, 5] as EnergyLevel[]).map((level) => {
                const meta = ENERGY_META[level];
                const active = energy === level;
                return (
                  <Pressable
                    key={level}
                    onPress={() => {
                      triggerLightHaptic();
                      setEnergy(level);
                    }}
                    style={[
                      styles.ratingItem,
                      {
                        backgroundColor: active ? theme.primarySoft : theme.surface,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Text style={styles.emojiMed}>{meta.emoji}</Text>
                    <Text
                      style={[
                        styles.ratingText,
                        { color: active ? theme.primary : theme.textSecondary },
                      ]}
                      numberOfLines={1}
                    >
                      {level}/5
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* 3. Sleep */}
            <Text style={[styles.sectionLabel, { color: theme.text }]}>{t.checkIn.stepSleep}</Text>
            <View
              style={[
                styles.sleepCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Pressable
                onPress={() => adjustSleep(-0.5)}
                style={[styles.stepBtn, { backgroundColor: theme.surfaceSoft }]}
              >
                <Text style={[styles.stepBtnText, { color: theme.text }]}>−0.5</Text>
              </Pressable>
              <View style={styles.sleepCenter}>
                <Text style={[styles.sleepValue, { color: theme.accent }]}>
                  {sleepHours.toFixed(1)} {t.today.hoursShort}
                </Text>
                <View style={styles.sleepPresets}>
                  {[6, 7, 7.5, 8, 9].map((preset) => (
                    <Pressable
                      key={preset}
                      onPress={() => {
                        triggerLightHaptic();
                        setSleepHours(preset);
                      }}
                      style={[
                        styles.presetChip,
                        {
                          backgroundColor:
                            sleepHours === preset ? theme.accent : theme.surfaceSoft,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: '600',
                          color: sleepHours === preset ? '#FFFFFF' : theme.textSecondary,
                        }}
                      >
                        {preset}h
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
              <Pressable
                onPress={() => adjustSleep(0.5)}
                style={[styles.stepBtn, { backgroundColor: theme.surfaceSoft }]}
              >
                <Text style={[styles.stepBtnText, { color: theme.text }]}>+0.5</Text>
              </Pressable>
            </View>

            {/* 4. Habits & Triggers */}
            <Text style={[styles.sectionLabel, { color: theme.text }]}>{t.checkIn.stepHabits}</Text>
            {CATEGORIES_ORDER.map((category) => {
              const items = habits.filter((h) => h.category === category);
              if (items.length === 0) return null;
              const isTrigger = category === 'triggers';
              return (
                <View key={category} style={styles.categoryBlock}>
                  <Text style={[styles.categoryTitle, { color: theme.textMuted }]}>
                    {t.categories[category]}
                  </Text>
                  <View style={styles.chipsWrap}>
                    {items.map((habit) => {
                      const active = selectedHabits.includes(habit.id);
                      const activeColor = isTrigger ? theme.negative : theme.primary;
                      const activeBg = isTrigger ? theme.negativeSoft : theme.primarySoft;
                      return (
                        <Pressable
                          key={habit.id}
                          onPress={() => toggleHabit(habit.id)}
                          style={[
                            styles.habitChip,
                            {
                              backgroundColor: active ? activeBg : theme.surface,
                              borderColor: active ? activeColor : theme.border,
                            },
                          ]}
                        >
                          <Text style={styles.chipEmoji}>{habit.emoji}</Text>
                          <Text
                            style={[
                              styles.chipLabel,
                              { color: active ? activeColor : theme.text },
                            ]}
                          >
                            {settings.language === 'pl' ? habit.labelPl : habit.labelEn}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              );
            })}

            {/* 5. Micro-note */}
            <Text style={[styles.sectionLabel, { color: theme.text }]}>{t.checkIn.stepNote}</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.promptsRow}
            >
              {t.checkIn.quickPrompts.map((prompt) => (
                <Pressable
                  key={prompt}
                  onPress={() => setNote((prev) => (prev ? `${prev} ${prompt} ` : `${prompt} `))}
                  style={[
                    styles.promptChip,
                    { backgroundColor: theme.surfaceSoft, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.promptText, { color: theme.textSecondary }]}>
                    + {prompt}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder={t.checkIn.notePlaceholder}
              placeholderTextColor={theme.textMuted}
              multiline
              maxLength={280}
              style={[
                styles.noteInput,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
            />
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: theme.border }]}>
            <Pressable
              onPress={onClose}
              style={[styles.cancelBtn, { backgroundColor: theme.surfaceSoft }]}
            >
              <Text style={{ color: theme.textSecondary, fontWeight: '600' }}>
                {t.checkIn.cancel}
              </Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              disabled={saving}
              style={[styles.saveBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.saveBtnText}>
                {saving ? '...' : t.checkIn.save}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '92%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  dateSub: {
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flexGrow: 0,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 28,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
    marginTop: 14,
  },
  ratingRow: {
    flexDirection: 'row',
    gap: 8,
  },
  ratingItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  emojiLarge: {
    fontSize: 24,
  },
  emojiMed: {
    fontSize: 20,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  sleepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  stepBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  stepBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  sleepCenter: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 8,
  },
  sleepValue: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 6,
  },
  sleepPresets: {
    flexDirection: 'row',
    gap: 6,
  },
  presetChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryBlock: {
    marginBottom: 12,
  },
  categoryTitle: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  habitChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  chipEmoji: {
    fontSize: 14,
  },
  chipLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  promptsRow: {
    marginBottom: 10,
  },
  promptChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 8,
  },
  promptText: {
    fontSize: 12,
    fontWeight: '500',
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    minHeight: 76,
    textAlignVertical: 'top',
    fontSize: 14,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  cancelBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
  },
  saveBtn: {
    flex: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
