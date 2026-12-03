import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useJournal } from '../context/JournalContext';
import { MOOD_META } from '../theme/theme';
import { JournalEntry } from '../types/journal';

interface TodayScreenProps {
  onOpenCheckIn: (entry?: JournalEntry) => void;
  onGoToInsights: () => void;
  onGoToSettings: () => void;
  onOpenMonthlyReview: () => void;
}

export const TodayScreen: React.FC<TodayScreenProps> = ({
  onOpenCheckIn,
  onGoToInsights,
  onGoToSettings,
  onOpenMonthlyReview,
}) => {
  const {
    entries,
    settings,
    theme,
    t,
    report,
    todayEntry,
    monthlyReport,
    currentMonthSurvey,
    getHabitLabel,
  } = useJournal();

  const hour = new Date().getHours();
  const greeting =
    hour < 12
      ? t.today.greetingMorning
      : hour < 18
      ? t.today.greetingAfternoon
      : t.today.greetingEvening;

  const topBooster = report.topBoosters[0];
  const topDrain = report.topDrains[0];
  const highlightCorr = topBooster ?? topDrain;

  const moodDiff =
    report.avgMoodPrev7d !== null
      ? Math.round((report.avgMood7d - report.avgMoodPrev7d) * 10) / 10
      : null;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header & Streak */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.greeting, { color: theme.text }]}>{greeting} 👋</Text>
          <Text style={[styles.tagline, { color: theme.textSecondary }]}>{t.tagline}</Text>
        </View>
        <View
          style={[
            styles.streakBadge,
            { backgroundColor: theme.warningSoft, borderColor: `${theme.warning}44` },
          ]}
        >
          <Text style={styles.streakEmoji}>🔥</Text>
          <Text style={[styles.streakNum, { color: theme.warning }]}>
            {report.currentStreak}
          </Text>
          <Text style={[styles.streakLabel, { color: theme.textSecondary }]}>
            {report.currentStreak === 1 ? t.today.streakDay : t.today.streakDays}
          </Text>
        </View>
      </View>

      {/* Main Check-in Hero Card */}
      <View
        style={[
          styles.heroCard,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        {todayEntry ? (
          <>
            <View style={styles.heroTopRow}>
              <View style={[styles.loggedPill, { backgroundColor: theme.positiveSoft }]}>
                <Text style={[styles.loggedPillText, { color: theme.positive }]}>
                  ✓ {t.today.todayLogged}
                </Text>
              </View>
              <Text style={styles.heroEmoji}>{MOOD_META[todayEntry.mood].emoji}</Text>
            </View>
            <View style={styles.metricsRow}>
              <View style={[styles.metricBox, { backgroundColor: theme.surfaceSoft }]}>
                <Text style={[styles.metricLabel, { color: theme.textMuted }]}>
                  {t.today.mood}
                </Text>
                <Text style={[styles.metricValue, { color: MOOD_META[todayEntry.mood].color }]}>
                  {todayEntry.mood}/5
                </Text>
              </View>
              <View style={[styles.metricBox, { backgroundColor: theme.surfaceSoft }]}>
                <Text style={[styles.metricLabel, { color: theme.textMuted }]}>
                  {t.today.energy}
                </Text>
                <Text style={[styles.metricValue, { color: theme.primary }]}>
                  {todayEntry.energy}/5
                </Text>
              </View>
              <View style={[styles.metricBox, { backgroundColor: theme.surfaceSoft }]}>
                <Text style={[styles.metricLabel, { color: theme.textMuted }]}>
                  {t.today.sleep}
                </Text>
                <Text style={[styles.metricValue, { color: theme.accent }]}>
                  {todayEntry.sleepHours}
                  {t.today.hoursShort}
                </Text>
              </View>
            </View>
            {todayEntry.note ? (
              <Text style={[styles.todayNote, { color: theme.textSecondary }]}>
                „{todayEntry.note}”
              </Text>
            ) : null}
            <Pressable
              onPress={() => onOpenCheckIn(todayEntry)}
              style={[styles.secondaryBtn, { backgroundColor: theme.surfaceSoft }]}
            >
              <Text style={[styles.secondaryBtnText, { color: theme.text }]}>
                {t.today.editTodayBtn}
              </Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={[styles.heroTitle, { color: theme.text }]}>
              {t.today.checkInCtaTitle}
            </Text>
            <Text style={[styles.heroSub, { color: theme.textSecondary }]}>
              {t.today.checkInCtaSub}
            </Text>
            <Pressable
              onPress={() => onOpenCheckIn()}
              style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.primaryBtnText}>＋ {t.today.checkInBtn}</Text>
            </Pressable>
          </>
        )}
      </View>

      {/* 7-Day Snapshot Strip */}
      {entries.length > 0 && (
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>{t.today.avg7d}</Text>
            {moodDiff !== null && (
              <View
                style={[
                  styles.deltaPill,
                  {
                    backgroundColor:
                      moodDiff >= 0 ? theme.positiveSoft : theme.negativeSoft,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '700',
                    color: moodDiff >= 0 ? theme.positive : theme.negative,
                  }}
                >
                  {moodDiff >= 0 ? `+${moodDiff}` : moodDiff} vs poprz. tydz.
                </Text>
              </View>
            )}
          </View>
          <View style={styles.metricsRow}>
            <View style={[styles.metricBox, { backgroundColor: theme.surfaceSoft }]}>
              <Text style={[styles.metricLabel, { color: theme.textMuted }]}>
                {t.today.mood}
              </Text>
              <Text style={[styles.metricValue, { color: theme.text }]}>
                {report.avgMood7d.toFixed(1)}
              </Text>
            </View>
            <View style={[styles.metricBox, { backgroundColor: theme.surfaceSoft }]}>
              <Text style={[styles.metricLabel, { color: theme.textMuted }]}>
                {t.today.energy}
              </Text>
              <Text style={[styles.metricValue, { color: theme.primary }]}>
                {report.avgEnergy7d.toFixed(1)}
              </Text>
            </View>
            <View style={[styles.metricBox, { backgroundColor: theme.surfaceSoft }]}>
              <Text style={[styles.metricLabel, { color: theme.textMuted }]}>
                {t.today.sleep}
              </Text>
              <Text style={[styles.metricValue, { color: theme.accent }]}>
                {report.avgSleep7d.toFixed(1)}
                {t.today.hoursShort}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Top Personal Discovery Card */}
      <Pressable
        onPress={onGoToInsights}
        style={[
          styles.discoveryCard,
          { backgroundColor: theme.surface, borderColor: theme.primary },
        ]}
      >
        <View style={styles.cardHeader}>
          <Text style={[styles.discoveryBadge, { color: theme.primary }]}>
            ✨ {t.today.topDiscovery}
          </Text>
          <Text style={[styles.linkText, { color: theme.accent }]}>
            {t.today.seeAllInsights} →
          </Text>
        </View>
        {highlightCorr ? (
          (() => {
            const meta = getHabitLabel(highlightCorr.habitId);
            const isPos = highlightCorr.moodDelta >= 0;
            return (
              <View style={styles.discoveryBody}>
                <Text style={styles.discoveryEmoji}>{meta.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.discoveryTitle, { color: theme.text }]}>
                    {meta.label}{' '}
                    <Text style={{ color: isPos ? theme.positive : theme.negative }}>
                      {isPos ? `+${highlightCorr.moodDelta}` : highlightCorr.moodDelta} pkt
                    </Text>
                  </Text>
                  <Text style={[styles.discoverySub, { color: theme.textSecondary }]}>
                    {settings.language === 'pl'
                      ? `W dni z tym nawykiem Twój nastrój jest średnio o ${Math.abs(
                          highlightCorr.moodDelta
                        )} pkt ${isPos ? 'wyższy' : 'niższy'} (próba: ${
                          highlightCorr.sampleCount
                        } dni).`
                      : `On days with this habit, your mood averages ${Math.abs(
                          highlightCorr.moodDelta
                        )} pts ${isPos ? 'higher' : 'lower'} (${
                          highlightCorr.sampleCount
                        } days logged).`}
                  </Text>
                </View>
              </View>
            );
          })()
        ) : (
          <Text style={[styles.discoverySub, { color: theme.textSecondary }]}>
            {t.today.noDiscoveryYet}
          </Text>
        )}
      </Pressable>

      {/* Monthly Review & Global Stats Card */}
      <Pressable
        onPress={onOpenMonthlyReview}
        style={[
          styles.proBanner,
          { backgroundColor: theme.primarySoft, borderColor: theme.primary },
        ]}
      >
        <Text style={{ fontSize: 22 }}>🌍</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.proBannerTitle, { color: theme.primary }]}>
            {t.today.monthlyBannerTitle}
            {currentMonthSurvey ? ' ✓' : ''}
          </Text>
          <Text style={[styles.proBannerSub, { color: theme.textSecondary }]}>
            {t.today.monthlyBannerSub} ({monthlyReport.loggedDays}/{monthlyReport.totalDaysTracked})
          </Text>
        </View>
        <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 16 }}>→</Text>
      </Pressable>

      {/* Daily Reminder Quick Status Pill */}
      {settings.reminderEnabled && (
        <Pressable
          onPress={onGoToSettings}
          style={[
            styles.proBanner,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={{ fontSize: 18 }}>🔔</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.proBannerTitle, { color: theme.text }]}>
              {t.today.reminderPill} {settings.reminderTime}
            </Text>
          </View>
          <Text style={{ color: theme.textMuted, fontWeight: '700', fontSize: 13 }}>
            {t.tabs.settings} →
          </Text>
        </Pressable>
      )}

      {/* Recent Entries */}
      {entries.length > 0 && (
        <View style={styles.recentSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            {t.today.recentEntries}
          </Text>
          {entries.slice(0, 3).map((entry) => {
            const moodMeta = MOOD_META[entry.mood];
            return (
              <Pressable
                key={entry.id}
                onPress={() => onOpenCheckIn(entry)}
                style={[
                  styles.entryRow,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <View
                  style={[
                    styles.entryMoodCircle,
                    { backgroundColor: `${moodMeta.color}22` },
                  ]}
                >
                  <Text style={{ fontSize: 22 }}>{moodMeta.emoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.entryTopLine}>
                    <Text style={[styles.entryDate, { color: theme.text }]}>
                      {entry.date}
                    </Text>
                    <Text style={[styles.entryMeta, { color: theme.textMuted }]}>
                      ⚡{entry.energy}/5 • 🌙 {entry.sleepHours}h
                    </Text>
                  </View>
                  {entry.note ? (
                    <Text
                      numberOfLines={1}
                      style={[styles.entryNote, { color: theme.textSecondary }]}
                    >
                      {entry.note}
                    </Text>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* Privacy Guarantee Pill */}
      <View style={styles.privacyWrap}>
        <Text style={[styles.privacyText, { color: theme.textMuted }]}>
          🔒 {t.today.privacyBadge}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '800',
  },
  tagline: {
    fontSize: 13,
    marginTop: 2,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
  streakEmoji: { fontSize: 15 },
  streakNum: { fontSize: 16, fontWeight: '800' },
  streakLabel: { fontSize: 11, fontWeight: '600' },
  heroCard: {
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    marginBottom: 14,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  loggedPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  loggedPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  heroEmoji: { fontSize: 30 },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  heroSub: {
    fontSize: 14,
    marginTop: 6,
    lineHeight: 20,
    marginBottom: 16,
  },
  primaryBtn: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryBtn: {
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  todayNote: {
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: 12,
    lineHeight: 19,
  },
  card: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  deltaPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metricBox: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 19,
    fontWeight: '800',
  },
  discoveryCard: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    marginBottom: 14,
  },
  discoveryBadge: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  linkText: {
    fontSize: 12,
    fontWeight: '700',
  },
  discoveryBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  discoveryEmoji: {
    fontSize: 30,
  },
  discoveryTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  discoverySub: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 3,
  },
  proBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 16,
    gap: 10,
  },
  proBannerTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  proBannerSub: {
    fontSize: 12,
    marginTop: 2,
  },
  recentSection: {
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 10,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  entryMoodCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  entryTopLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  entryDate: {
    fontSize: 14,
    fontWeight: '700',
  },
  entryMeta: {
    fontSize: 12,
    fontWeight: '600',
  },
  entryNote: {
    fontSize: 13,
    marginTop: 3,
  },
  privacyWrap: {
    alignItems: 'center',
    marginTop: 14,
  },
  privacyText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
