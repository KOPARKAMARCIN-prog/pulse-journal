import React from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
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

  const isDark = settings.themeMode === 'dark';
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

  const heroGradient: [string, string, string] = isDark
    ? ['#1D1B4B', '#171F3A', '#131A2A']
    : ['#EEF0FF', '#E9F4FF', '#FFFFFF'];

  const monthlyGradient: [string, string] = isDark
    ? ['#31256A', '#173753']
    : ['#6355F5', '#0284C7'];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Brand & Greeting Header */}
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <View style={styles.brandRow}>
            <View style={[styles.brandDot, { backgroundColor: theme.primary }]} />
            <Text style={[styles.brandName, { color: theme.primary }]}>PULSEJOURNAL</Text>
          </View>
          <Text style={[styles.greeting, { color: theme.text }]}>{greeting}</Text>
          <Text style={[styles.tagline, { color: theme.textSecondary }]}>{t.tagline}</Text>
        </View>
        <View
          style={[
            styles.streakBadge,
            { backgroundColor: theme.warningSoft, borderColor: `${theme.warning}44` },
          ]}
        >
          <Ionicons name="flame" size={18} color={theme.warning} />
          <Text style={[styles.streakNum, { color: theme.warning }]}>
            {report.currentStreak}
          </Text>
          <Text style={[styles.streakLabel, { color: theme.textSecondary }]}>
            {report.currentStreak === 1 ? t.today.streakDay : t.today.streakDays}
          </Text>
        </View>
      </View>

      {/* Gradient Hero Check-in Card */}
      <LinearGradient
        colors={heroGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.heroCard,
          { borderColor: isDark ? '#323E66' : '#D4DCFF' },
        ]}
      >
        {todayEntry ? (
          <>
            <View style={styles.heroTopRow}>
              <View style={[styles.loggedPill, { backgroundColor: theme.positiveSoft }]}>
                <Ionicons name="checkmark-circle" size={15} color={theme.positive} />
                <Text style={[styles.loggedPillText, { color: theme.positive }]}>
                  {t.today.todayLogged}
                </Text>
              </View>
              <View
                style={[
                  styles.heroMoodRing,
                  { borderColor: MOOD_META[todayEntry.mood].color },
                ]}
              >
                <Text style={styles.heroEmoji}>{MOOD_META[todayEntry.mood].emoji}</Text>
              </View>
            </View>
            <View style={styles.metricsRow}>
              <View style={[styles.metricBox, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.85)' }]}>
                <Text style={[styles.metricLabel, { color: theme.textMuted }]}>
                  {t.today.mood}
                </Text>
                <Text style={[styles.metricValue, { color: MOOD_META[todayEntry.mood].color }]}>
                  {todayEntry.mood}/5
                </Text>
              </View>
              <View style={[styles.metricBox, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.85)' }]}>
                <Text style={[styles.metricLabel, { color: theme.textMuted }]}>
                  {t.today.energy}
                </Text>
                <Text style={[styles.metricValue, { color: theme.primary }]}>
                  {todayEntry.energy}/5
                </Text>
              </View>
              <View style={[styles.metricBox, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.85)' }]}>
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
              style={({ pressed }) => [
                styles.secondaryBtn,
                { backgroundColor: isDark ? 'rgba(255,255,255,0.09)' : '#FFFFFF' },
                pressed && { opacity: 0.8 },
              ]}
            >
              <Ionicons name="create-outline" size={16} color={theme.text} />
              <Text style={[styles.secondaryBtnText, { color: theme.text }]}>
                {t.today.editTodayBtn}
              </Text>
            </Pressable>
          </>
        ) : (
          <>
            <View style={styles.heroBadgeRow}>
              <Ionicons name="sparkles" size={15} color={theme.primary} />
              <Text style={[styles.heroEyebrow, { color: theme.primary }]}>
                {settings.language === 'pl' ? 'DZIENNY PULS • 30 SEKUND' : 'DAILY PULSE • 30 SECONDS'}
              </Text>
            </View>
            <Text style={[styles.heroTitle, { color: theme.text }]}>
              {t.today.checkInCtaTitle}
            </Text>
            <Text style={[styles.heroSub, { color: theme.textSecondary }]}>
              {t.today.checkInCtaSub}
            </Text>
            <Pressable
              onPress={() => onOpenCheckIn()}
              style={({ pressed }) => [pressed && { transform: [{ scale: 0.98 }] }]}
            >
              <LinearGradient
                colors={['#7C6CFF', '#5647F5']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.primaryBtn}
              >
                <Ionicons name="add-circle" size={20} color="#FFFFFF" />
                <Text style={styles.primaryBtnText}>{t.today.checkInBtn}</Text>
              </LinearGradient>
            </Pressable>
          </>
        )}
      </LinearGradient>

      {/* 7-Day Snapshot Strip */}
      {entries.length > 0 && (
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.cardHeader}>
            <View style={styles.titleIconRow}>
              <Ionicons name="trending-up" size={17} color={theme.accent} />
              <Text style={[styles.cardTitle, { color: theme.text }]}>{t.today.avg7d}</Text>
            </View>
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
                    fontSize: 11,
                    fontWeight: '800',
                    color: moodDiff >= 0 ? theme.positive : theme.negative,
                  }}
                >
                  {moodDiff >= 0 ? `↑ +${moodDiff}` : `↓ ${moodDiff}`}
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
        style={({ pressed }) => [
          styles.discoveryCard,
          { backgroundColor: theme.surface, borderColor: theme.border },
          pressed && { opacity: 0.88 },
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={styles.titleIconRow}>
            <Ionicons name="sparkles" size={15} color={theme.primary} />
            <Text style={[styles.discoveryBadge, { color: theme.primary }]}>
              {t.today.topDiscovery}
            </Text>
          </View>
          <View style={styles.titleIconRow}>
            <Text style={[styles.linkText, { color: theme.accent }]}>
              {t.today.seeAllInsights}
            </Text>
            <Ionicons name="chevron-forward" size={14} color={theme.accent} />
          </View>
        </View>
        {highlightCorr ? (
          (() => {
            const meta = getHabitLabel(highlightCorr.habitId);
            const isPos = highlightCorr.moodDelta >= 0;
            return (
              <View style={styles.discoveryBody}>
                <View
                  style={[
                    styles.discoveryIconCircle,
                    { backgroundColor: isPos ? theme.positiveSoft : theme.negativeSoft },
                  ]}
                >
                  <Text style={styles.discoveryEmoji}>{meta.emoji}</Text>
                </View>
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

      {/* Gradient Monthly Wrap-Up & Community Banner */}
      <Pressable
        onPress={onOpenMonthlyReview}
        style={({ pressed }) => [pressed && { transform: [{ scale: 0.985 }] }]}
      >
        <LinearGradient
          colors={monthlyGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.monthlyBanner}
        >
          <View style={styles.monthlyIconWrap}>
            <Ionicons name="globe-outline" size={22} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.monthlyTitle}>
              {t.today.monthlyBannerTitle}
              {currentMonthSurvey ? ' ✓' : ''}
            </Text>
            <Text style={styles.monthlySub}>
              {t.today.monthlyBannerSub} ({monthlyReport.loggedDays}/
              {monthlyReport.totalDaysTracked})
            </Text>
          </View>
          <Ionicons name="arrow-forward-circle" size={26} color="rgba(255,255,255,0.9)" />
        </LinearGradient>
      </Pressable>

      {/* Daily Reminder Status Pill */}
      {settings.reminderEnabled && (
        <Pressable
          onPress={onGoToSettings}
          style={({ pressed }) => [
            styles.reminderPill,
            { backgroundColor: theme.surface, borderColor: theme.border },
            pressed && { opacity: 0.85 },
          ]}
        >
          <View style={[styles.reminderIconWrap, { backgroundColor: theme.primarySoft }]}>
            <Ionicons name="notifications" size={16} color={theme.primary} />
          </View>
          <Text style={[styles.reminderText, { color: theme.text }]}>
            {t.today.reminderPill}{' '}
            <Text style={{ color: theme.primary, fontWeight: '800' }}>
              {settings.reminderTime}
            </Text>
          </Text>
          <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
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
                style={({ pressed }) => [
                  styles.entryRow,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                  pressed && { opacity: 0.85 },
                ]}
              >
                <View
                  style={[
                    styles.entryMoodCircle,
                    { backgroundColor: `${moodMeta.color}22`, borderColor: `${moodMeta.color}55` },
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
        <Ionicons name="shield-checkmark" size={14} color={theme.positive} />
        <Text style={[styles.privacyText, { color: theme.textMuted }]}>
          {t.today.privacyBadge}
        </Text>
      </View>
    </ScrollView>
  );
};

const cardShadow = Platform.select({
  ios: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
  },
  android: {
    elevation: 3,
  },
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 42 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
    gap: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  brandDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  brandName: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  greeting: {
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.4,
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
  streakNum: { fontSize: 16, fontWeight: '800' },
  streakLabel: { fontSize: 11, fontWeight: '600' },
  heroCard: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    marginBottom: 14,
    ...cardShadow,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  heroEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  loggedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  loggedPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  heroMoodRing: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmoji: { fontSize: 26 },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  heroSub: {
    fontSize: 14,
    marginTop: 6,
    lineHeight: 20,
    marginBottom: 18,
  },
  primaryBtn: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  secondaryBtn: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 14,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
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
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    marginBottom: 14,
    ...cardShadow,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  deltaPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metricBox: {
    flex: 1,
    borderRadius: 15,
    paddingVertical: 12,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  discoveryCard: {
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    marginBottom: 14,
    ...cardShadow,
  },
  discoveryBadge: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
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
  discoveryIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  discoveryEmoji: {
    fontSize: 24,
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
  monthlyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 22,
    marginBottom: 14,
    gap: 12,
    ...cardShadow,
  },
  monthlyIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthlyTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  monthlySub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    marginTop: 2,
    lineHeight: 17,
  },
  reminderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
    gap: 10,
  },
  reminderIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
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
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  entryMoodCircle: {
    width: 44,
    height: 44,
    borderRadius: 15,
    borderWidth: 1,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 14,
  },
  privacyText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
