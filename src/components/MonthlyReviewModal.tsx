import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useJournal } from '../context/JournalContext';
import { MOOD_META } from '../theme/theme';
import { MoodLevel } from '../types/journal';

interface MonthlyReviewModalProps {
  visible: boolean;
  onClose: () => void;
}

type SectionTab = 'changes' | 'survey' | 'global';

const WIN_OPTIONS = [
  { id: 'better_sleep', emoji: '🌙', pl: 'Lepszy sen', en: 'Better sleep' },
  { id: 'more_movement', emoji: '🏋️', pl: 'Więcej ruchu', en: 'More movement' },
  { id: 'less_stress', emoji: '🧘', pl: 'Mniej stresu', en: 'Less stress' },
  { id: 'better_focus', emoji: '🎯', pl: 'Lepszy fokus', en: 'Better focus' },
  { id: 'social_balance', emoji: '🤝', pl: 'Czas dla bliskich', en: 'Quality social time' },
];

const GOAL_OPTIONS = [
  { id: 'sleep_75', emoji: '🛏️', pl: 'Spać min. 7,5 h', en: 'Sleep 7.5h+ nightly' },
  { id: 'no_late_screen', emoji: '📵', pl: 'Bez ekranu przed snem', en: 'No screens before bed' },
  { id: 'workout_3x', emoji: '🔥', pl: 'Trening 3× w tygodniu', en: 'Work out 3× / week' },
  { id: 'daily_log', emoji: '⚡', pl: '100% regularności wpisów', en: 'Log every day' },
];

export const MonthlyReviewModal: React.FC<MonthlyReviewModalProps> = ({
  visible,
  onClose,
}) => {
  const {
    settings,
    theme,
    monthlyReport,
    globalStats,
    currentMonthSurvey,
    submitMonthlySurvey,
    getHabitLabel,
  } = useJournal();

  const isPl = settings.language === 'pl';
  const [tab, setTab] = useState<SectionTab>('changes');
  const [overallRating, setOverallRating] = useState<MoodLevel>(4);
  const [biggestWinId, setBiggestWinId] = useState<string>('better_sleep');
  const [nextMonthGoalId, setNextMonthGoalId] = useState<string>('sleep_75');
  const [reflectionNote, setReflectionNote] = useState<string>('');
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setSavedBanner(false);
    if (currentMonthSurvey) {
      setOverallRating(currentMonthSurvey.overallRating);
      setBiggestWinId(currentMonthSurvey.biggestWinId);
      setNextMonthGoalId(currentMonthSurvey.nextMonthGoalId);
      setReflectionNote(currentMonthSurvey.reflectionNote);
    }
  }, [visible, currentMonthSurvey]);

  const handleSaveSurvey = async () => {
    await submitMonthlySurvey({
      overallRating,
      biggestWinId,
      nextMonthGoalId,
      reflectionNote: reflectionNote.trim(),
    });
    setSavedBanner(true);
    setTimeout(() => setTab('global'), 700);
  };

  const formatDelta = (val: number | null, suffix = '') => {
    if (val === null) return '–';
    const sign = val > 0 ? '+' : '';
    return `${sign}${val.toFixed(2)}${suffix}`;
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: theme.overlay }]}>
        <View
          style={[
            styles.sheet,
            { backgroundColor: theme.background, borderColor: theme.border },
          ]}
        >
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <View>
              <Text style={[styles.badge, { color: theme.primary }]}>
                {isPl ? 'PODSUMOWANIE MIESIĄCA' : 'MONTHLY WRAP-UP'} • {monthlyReport.monthKey}
              </Text>
              <Text style={[styles.title, { color: theme.text }]}>
                {isPl ? 'Twoje zmiany i społeczność' : 'Your Changes & Community'}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.surfaceSoft }]}
            >
              <Text style={{ color: theme.textSecondary, fontWeight: '700' }}>✕</Text>
            </Pressable>
          </View>

          {/* Segmented Tabs */}
          <View style={[styles.segmentRow, { backgroundColor: theme.surface }]}>
            {(
              [
                { key: 'changes', label: isPl ? '1. Zmiany' : '1. Changes' },
                { key: 'survey', label: isPl ? '2. Ankieta' : '2. Survey' },
                { key: 'global', label: isPl ? '3. Globalne' : '3. Global' },
              ] as Array<{ key: SectionTab; label: string }>
            ).map((item) => {
              const active = tab === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => setTab(item.key)}
                  style={[
                    styles.segmentBtn,
                    active && { backgroundColor: theme.primary },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '800',
                      color: active ? '#FFFFFF' : theme.textSecondary,
                    }}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* TAB 1: PERSONAL MONTHLY CHANGES */}
            {tab === 'changes' && (
              <>
                <View
                  style={[
                    styles.card,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.cardTitle, { color: theme.text }]}>
                    📅 {isPl ? '30 dni w bazie (wpisane vs pominięte)' : '30-Day Database Record (Logged vs Missed)'}
                  </Text>
                  <Text style={[styles.cardSub, { color: theme.textMuted }]}>
                    {isPl
                      ? `Uzupełniono ${monthlyReport.loggedDays} z ${monthlyReport.totalDaysTracked} dni (${monthlyReport.consistencyPct}%) • Pominięto: ${monthlyReport.missedDays}`
                      : `Logged ${monthlyReport.loggedDays} of ${monthlyReport.totalDaysTracked} days (${monthlyReport.consistencyPct}%) • Missed: ${monthlyReport.missedDays}`}
                  </Text>

                  <View style={styles.dotsGrid}>
                    {monthlyReport.dailyTimeline.map((rec) => {
                      const dotColor =
                        rec.status === 'logged' && rec.mood
                          ? MOOD_META[rec.mood].color
                          : theme.surfaceSoft;
                      return (
                        <View
                          key={rec.date}
                          style={[
                            styles.dayDot,
                            {
                              backgroundColor: dotColor,
                              borderColor:
                                rec.status === 'missed' ? theme.border : 'transparent',
                            },
                          ]}
                        >
                          <Text
                            style={{
                              fontSize: 9,
                              fontWeight: '700',
                              color:
                                rec.status === 'logged' ? '#FFFFFF' : theme.textMuted,
                            }}
                          >
                            {rec.date.slice(8, 10)}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </View>

                {/* Progress Early vs Late Month */}
                <View
                  style={[
                    styles.card,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.cardTitle, { color: theme.text }]}>
                    📈 {isPl ? 'Zmiana przez cały miesiąc' : 'Progress Across the Month'}
                  </Text>
                  <Text style={[styles.cardSub, { color: theme.textMuted }]}>
                    {isPl
                      ? 'Porównanie drugiej połowy miesiąca z pierwszą'
                      : 'Second half of the month compared to the first half'}
                  </Text>

                  <View style={styles.kpiRow}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.surfaceSoft }]}>
                      <Text style={[styles.kpiLabel, { color: theme.textMuted }]}>
                        {isPl ? 'Nastrój' : 'Mood'}
                      </Text>
                      <Text style={[styles.kpiBig, { color: theme.text }]}>
                        {monthlyReport.avgMood.toFixed(1)}
                      </Text>
                      <Text
                        style={[
                          styles.kpiDelta,
                          {
                            color:
                              (monthlyReport.moodProgressDelta ?? 0) >= 0
                                ? theme.positive
                                : theme.negative,
                          },
                        ]}
                      >
                        {formatDelta(monthlyReport.moodProgressDelta)}
                      </Text>
                    </View>

                    <View style={[styles.kpiBox, { backgroundColor: theme.surfaceSoft }]}>
                      <Text style={[styles.kpiLabel, { color: theme.textMuted }]}>
                        {isPl ? 'Energia' : 'Energy'}
                      </Text>
                      <Text style={[styles.kpiBig, { color: theme.primary }]}>
                        {monthlyReport.avgEnergy.toFixed(1)}
                      </Text>
                      <Text
                        style={[
                          styles.kpiDelta,
                          {
                            color:
                              (monthlyReport.energyProgressDelta ?? 0) >= 0
                                ? theme.positive
                                : theme.negative,
                          },
                        ]}
                      >
                        {formatDelta(monthlyReport.energyProgressDelta)}
                      </Text>
                    </View>

                    <View style={[styles.kpiBox, { backgroundColor: theme.surfaceSoft }]}>
                      <Text style={[styles.kpiLabel, { color: theme.textMuted }]}>
                        {isPl ? 'Sen' : 'Sleep'}
                      </Text>
                      <Text style={[styles.kpiBig, { color: theme.accent }]}>
                        {monthlyReport.avgSleep.toFixed(1)}h
                      </Text>
                      <Text
                        style={[
                          styles.kpiDelta,
                          {
                            color:
                              (monthlyReport.sleepProgressDelta ?? 0) >= 0
                                ? theme.positive
                                : theme.negative,
                          },
                        ]}
                      >
                        {formatDelta(monthlyReport.sleepProgressDelta, 'h')}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Highlights */}
                {monthlyReport.bestDay && (
                  <View
                    style={[
                      styles.card,
                      { backgroundColor: theme.surface, borderColor: theme.border },
                    ]}
                  >
                    <Text style={[styles.cardTitle, { color: theme.text }]}>
                      🏆 {isPl ? 'Najważniejsze momenty' : 'Month Highlights'}
                    </Text>
                    <View style={styles.highlightRow}>
                      <Text style={{ fontSize: 20 }}>🌟</Text>
                      <Text style={[styles.highlightText, { color: theme.textSecondary }]}>
                        {isPl ? 'Najlepszy dzień: ' : 'Best day: '}
                        <Text style={{ color: theme.positive, fontWeight: '700' }}>
                          {monthlyReport.bestDay.date} ({monthlyReport.bestDay.mood}/5)
                        </Text>
                      </Text>
                    </View>
                    {monthlyReport.hardestDay && (
                      <View style={styles.highlightRow}>
                        <Text style={{ fontSize: 20 }}>🌧️</Text>
                        <Text style={[styles.highlightText, { color: theme.textSecondary }]}>
                          {isPl ? 'Najtrudniejszy dzień: ' : 'Hardest day: '}
                          <Text style={{ color: theme.negative, fontWeight: '700' }}>
                            {monthlyReport.hardestDay.date} ({monthlyReport.hardestDay.mood}/5)
                          </Text>
                        </Text>
                      </View>
                    )}
                    {monthlyReport.mostFrequentHabitId && (
                      <View style={styles.highlightRow}>
                        <Text style={{ fontSize: 20 }}>
                          {getHabitLabel(monthlyReport.mostFrequentHabitId).emoji}
                        </Text>
                        <Text style={[styles.highlightText, { color: theme.textSecondary }]}>
                          {isPl ? 'Najczęstszy nawyk: ' : 'Most frequent habit: '}
                          <Text style={{ color: theme.text, fontWeight: '700' }}>
                            {getHabitLabel(monthlyReport.mostFrequentHabitId).label}
                          </Text>
                        </Text>
                      </View>
                    )}
                  </View>
                )}

                <Pressable
                  onPress={() => setTab('survey')}
                  style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
                >
                  <Text style={styles.primaryBtnText}>
                    {isPl ? 'Przejdź do ankiety miesiąca →' : 'Continue to Monthly Survey →'}
                  </Text>
                </Pressable>
              </>
            )}

            {/* TAB 2: END-OF-MONTH SURVEY */}
            {tab === 'survey' && (
              <>
                {savedBanner && (
                  <View style={[styles.savedBox, { backgroundColor: theme.positiveSoft }]}>
                    <Text style={{ color: theme.positive, fontWeight: '800' }}>
                      ✓{' '}
                      {isPl
                        ? 'Ankieta zapisana i zsynchronizowana z bazą!'
                        : 'Survey saved and synced to the database!'}
                    </Text>
                  </View>
                )}

                <View
                  style={[
                    styles.card,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.cardTitle, { color: theme.text }]}>
                    1. {isPl ? 'Jak ogólnie oceniasz ten miesiąc?' : 'How would you rate this month overall?'}
                  </Text>
                  <View style={styles.ratingRow}>
                    {([1, 2, 3, 4, 5] as MoodLevel[]).map((lvl) => {
                      const active = overallRating === lvl;
                      const meta = MOOD_META[lvl];
                      return (
                        <Pressable
                          key={lvl}
                          onPress={() => setOverallRating(lvl)}
                          style={[
                            styles.ratingBtn,
                            {
                              backgroundColor: active
                                ? `${meta.color}26`
                                : theme.surfaceSoft,
                              borderColor: active ? meta.color : 'transparent',
                            },
                          ]}
                        >
                          <Text style={{ fontSize: 22 }}>{meta.emoji}</Text>
                          <Text
                            style={{
                              fontSize: 11,
                              fontWeight: '700',
                              color: active ? meta.color : theme.textMuted,
                              marginTop: 3,
                            }}
                          >
                            {lvl}/5
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <Text style={[styles.cardTitle, { color: theme.text, marginTop: 18 }]}>
                    2. {isPl ? 'Twoja największa zmiana na plus?' : 'Your biggest win this month?'}
                  </Text>
                  <View style={styles.chipsWrap}>
                    {WIN_OPTIONS.map((opt) => {
                      const active = biggestWinId === opt.id;
                      return (
                        <Pressable
                          key={opt.id}
                          onPress={() => setBiggestWinId(opt.id)}
                          style={[
                            styles.choiceChip,
                            {
                              backgroundColor: active
                                ? theme.positiveSoft
                                : theme.surfaceSoft,
                              borderColor: active ? theme.positive : theme.border,
                            },
                          ]}
                        >
                          <Text
                            style={{
                              color: active ? theme.positive : theme.text,
                              fontWeight: '700',
                              fontSize: 13,
                            }}
                          >
                            {opt.emoji} {isPl ? opt.pl : opt.en}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <Text style={[styles.cardTitle, { color: theme.text, marginTop: 18 }]}>
                    3. {isPl ? 'Główny cel na kolejny miesiąc:' : 'Main focus for next month:'}
                  </Text>
                  <View style={styles.chipsWrap}>
                    {GOAL_OPTIONS.map((opt) => {
                      const active = nextMonthGoalId === opt.id;
                      return (
                        <Pressable
                          key={opt.id}
                          onPress={() => setNextMonthGoalId(opt.id)}
                          style={[
                            styles.choiceChip,
                            {
                              backgroundColor: active
                                ? theme.primarySoft
                                : theme.surfaceSoft,
                              borderColor: active ? theme.primary : theme.border,
                            },
                          ]}
                        >
                          <Text
                            style={{
                              color: active ? theme.primary : theme.text,
                              fontWeight: '700',
                              fontSize: 13,
                            }}
                          >
                            {opt.emoji} {isPl ? opt.pl : opt.en}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <Text style={[styles.cardTitle, { color: theme.text, marginTop: 18 }]}>
                    4. {isPl ? 'Krótki wniosek dla siebie (opcjonalnie):' : 'One takeaway for yourself (optional):'}
                  </Text>
                  <TextInput
                    value={reflectionNote}
                    onChangeText={setReflectionNote}
                    placeholder={
                      isPl
                        ? 'Np. Kiedy śpię 8h i odkładam telefon, mam dużo lepszy tydzień...'
                        : 'e.g. Sleeping 8h and putting my phone away makes my entire week better...'
                    }
                    placeholderTextColor={theme.textMuted}
                    multiline
                    style={[
                      styles.noteInput,
                      {
                        backgroundColor: theme.surfaceSoft,
                        color: theme.text,
                        borderColor: theme.border,
                      },
                    ]}
                  />
                </View>

                <Pressable
                  onPress={handleSaveSurvey}
                  style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
                >
                  <Text style={styles.primaryBtnText}>
                    {isPl
                      ? 'Zapisz ankietę i zobacz statystyki globalne →'
                      : 'Submit Survey & See Global Stats →'}
                  </Text>
                </Pressable>
              </>
            )}

            {/* TAB 3: GLOBAL COMMUNITY STATISTICS */}
            {tab === 'global' && (
              <>
                <View
                  style={[
                    styles.globalHero,
                    { backgroundColor: theme.primarySoft, borderColor: theme.primary },
                  ]}
                >
                  <Text style={[styles.globalHeroTitle, { color: theme.primary }]}>
                    🌍 {isPl ? 'Statystyki globalne społeczności' : 'Global Community Trends'}
                  </Text>
                  <Text style={[styles.globalHeroSub, { color: theme.textSecondary }]}>
                    {isPl
                      ? `Na podstawie anonimowych wyników ${globalStats.activeUsersCount.toLocaleString()} aktywnych użytkowników w tym miesiącu.`
                      : `Based on anonymized monthly trends from ${globalStats.activeUsersCount.toLocaleString()} active users.`}
                  </Text>
                  <View style={[styles.percentilePill, { backgroundColor: theme.surface }]}>
                    <Text style={{ color: theme.positive, fontWeight: '800', fontSize: 13 }}>
                      🏅{' '}
                      {isPl
                        ? `Twój średni nastrój jest wyższy niż u ${monthlyReport.percentileVsGlobal}% użytkowników`
                        : `Your average mood is higher than ${monthlyReport.percentileVsGlobal}% of users`}
                    </Text>
                  </View>
                </View>

                {/* You vs Global Comparison */}
                <View
                  style={[
                    styles.card,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.cardTitle, { color: theme.text }]}>
                    ⚖️ {isPl ? 'Ty vs Średnia globalna' : 'You vs Global Average'}
                  </Text>

                  {[
                    {
                      label: isPl ? 'Średni nastrój' : 'Average mood',
                      yours: `${monthlyReport.avgMood.toFixed(2)} / 5`,
                      global: `${globalStats.avgMood.toFixed(2)} / 5`,
                      better: monthlyReport.avgMood >= globalStats.avgMood,
                    },
                    {
                      label: isPl ? 'Zmiana nastroju w miesiącu' : 'Monthly mood improvement',
                      yours: formatDelta(monthlyReport.moodProgressDelta),
                      global: `+${globalStats.avgMoodMonthlyChange.toFixed(2)}`,
                      better:
                        (monthlyReport.moodProgressDelta ?? 0) >=
                        globalStats.avgMoodMonthlyChange,
                    },
                    {
                      label: isPl ? 'Średni sen' : 'Average sleep',
                      yours: `${monthlyReport.avgSleep.toFixed(1)} h`,
                      global: `${globalStats.avgSleepHours.toFixed(1)} h`,
                      better: monthlyReport.avgSleep >= globalStats.avgSleepHours,
                    },
                    {
                      label: isPl ? 'Regularność wpisów' : 'Check-in consistency',
                      yours: `${monthlyReport.consistencyPct}%`,
                      global: `${globalStats.avgConsistencyPct}%`,
                      better: monthlyReport.consistencyPct >= globalStats.avgConsistencyPct,
                    },
                  ].map((row) => (
                    <View
                      key={row.label}
                      style={[styles.compareRow, { borderBottomColor: theme.border }]}
                    >
                      <Text style={[styles.compareLabel, { color: theme.textSecondary }]}>
                        {row.label}
                      </Text>
                      <View style={styles.compareVals}>
                        <Text
                          style={{
                            color: row.better ? theme.positive : theme.text,
                            fontWeight: '800',
                            fontSize: 13,
                          }}
                        >
                          {row.yours}
                        </Text>
                        <Text style={{ color: theme.textMuted, fontSize: 12 }}>
                          vs {row.global}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>

                {/* Top Global Drivers */}
                <View
                  style={[
                    styles.card,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.cardTitle, { color: theme.positive }]}>
                    🚀 {isPl ? 'Co najbardziej pomaga ludziom globalnie' : 'Top Global Mood Boosters'}
                  </Text>
                  {globalStats.topGlobalBoosters.map((b) => {
                    const meta = getHabitLabel(b.habitId);
                    return (
                      <View key={b.habitId} style={styles.driverRow}>
                        <Text style={{ color: theme.text, fontWeight: '600', fontSize: 14 }}>
                          {meta.emoji} {meta.label}
                        </Text>
                        <Text style={{ color: theme.positive, fontWeight: '800' }}>
                          +{b.avgDelta.toFixed(2)} pkt
                        </Text>
                      </View>
                    );
                  })}

                  <Text
                    style={[styles.cardTitle, { color: theme.negative, marginTop: 14 }]}
                  >
                    🪫 {isPl ? 'Co najbardziej obniża nastrój globalnie' : 'Top Global Mood Drains'}
                  </Text>
                  {globalStats.topGlobalDrains.map((d) => {
                    const meta = getHabitLabel(d.habitId);
                    return (
                      <View key={d.habitId} style={styles.driverRow}>
                        <Text style={{ color: theme.text, fontWeight: '600', fontSize: 14 }}>
                          {meta.emoji} {meta.label}
                        </Text>
                        <Text style={{ color: theme.negative, fontWeight: '800' }}>
                          {d.avgDelta.toFixed(2)} pkt
                        </Text>
                      </View>
                    );
                  })}
                </View>

                <Text style={[styles.sourceNote, { color: theme.textMuted }]}>
                  {globalStats.source === 'cloud'
                    ? isPl
                      ? '☁️ Dane zsynchronizowane na żywo z bazą Firebase Firestore.'
                      : '☁️ Live aggregated data from Firebase Firestore.'
                    : isPl
                    ? '📡 Tryb lokalny (benchmark społeczności) — po podpięciu klucza Firebase dane pobierają się na żywo z bazy.'
                    : '📡 Local benchmark mode — connect Firebase keys to pull live community aggregates.'}
                </Text>
              </>
            )}
          </ScrollView>
        </View>
      </View>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  badge: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentRow: {
    flexDirection: 'row',
    padding: 6,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 14,
    gap: 6,
  },
  segmentBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 10,
  },
  scroll: { flexGrow: 0 },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 4,
  },
  cardSub: {
    fontSize: 12,
    marginBottom: 12,
  },
  dotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  dayDot: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 8,
  },
  kpiBox: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  kpiLabel: { fontSize: 11, fontWeight: '600' },
  kpiBig: { fontSize: 19, fontWeight: '800', marginTop: 2 },
  kpiDelta: { fontSize: 12, fontWeight: '800', marginTop: 2 },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  highlightText: { fontSize: 13, flex: 1 },
  primaryBtn: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  savedBox: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  ratingRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  ratingBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  choiceChip: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 72,
    textAlignVertical: 'top',
    fontSize: 13,
    marginTop: 8,
  },
  globalHero: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    marginBottom: 14,
  },
  globalHeroTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  globalHeroSub: {
    fontSize: 13,
    marginTop: 4,
    lineHeight: 19,
  },
  percentilePill: {
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
  },
  compareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  compareLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  compareVals: {
    alignItems: 'flex-end',
  },
  driverRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  sourceNote: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
    marginTop: 4,
  },
});
