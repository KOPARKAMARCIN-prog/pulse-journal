import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { CorrelationBar } from '../components/CorrelationBar';
import { MoodTrendChart } from '../components/MoodTrendChart';
import { useJournal } from '../context/JournalContext';

interface InsightsScreenProps {
  onOpenMonthlyReview: () => void;
}

export const InsightsScreen: React.FC<InsightsScreenProps> = ({
  onOpenMonthlyReview,
}) => {
  const { entries, settings, theme, t, report, monthlyReport, getHabitLabel } = useJournal();

  const pearsonText = (() => {
    const r = report.sleepMoodPearsonR;
    if (r === null) return null;
    if (r >= 0.5) return `${t.insights.sleepPearsonStrong} (r = ${r})`;
    if (r >= 0.25) return `${t.insights.sleepPearsonModerate} (r = ${r})`;
    return `${t.insights.sleepPearsonWeak} (r = ${r})`;
  })();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.screenTitle, { color: theme.text }]}>{t.insights.title}</Text>
      <Text style={[styles.screenSub, { color: theme.textSecondary }]}>
        {t.insights.subtitle}
      </Text>

      {/* Monthly Review & Global Community CTA */}
      <Pressable
        onPress={onOpenMonthlyReview}
        style={({ pressed }) => [pressed && { transform: [{ scale: 0.985 }] }]}
      >
        <LinearGradient
          colors={
            settings.themeMode === 'dark'
              ? ['#31256A', '#173753']
              : ['#6355F5', '#0284C7']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.card, { borderColor: 'transparent', flexDirection: 'row', alignItems: 'center', gap: 12 }]}
        >
          <Ionicons name="globe-outline" size={26} color="#FFFFFF" />
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { color: '#FFFFFF' }]}>
              {t.today.monthlyBannerTitle} ({monthlyReport.consistencyPct}%)
            </Text>
            <Text style={[styles.cardSub, { color: 'rgba(255,255,255,0.85)', marginBottom: 0 }]}>
              {t.today.monthlyBannerSub}
            </Text>
          </View>
          <Ionicons name="arrow-forward-circle" size={24} color="rgba(255,255,255,0.9)" />
        </LinearGradient>
      </Pressable>

      {entries.length < 5 ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={styles.emptyEmoji}>🧪</Text>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            {t.insights.notEnoughData} ({entries.length}/5)
          </Text>
        </View>
      ) : (
        <>
          {/* 14-day Trend */}
          <MoodTrendChart entries={entries} />

          {/* Top Boosters */}
          {report.topBoosters.length > 0 && (
            <View
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.cardTitle, { color: theme.positive }]}>
                🚀 {t.insights.boostersTitle}
              </Text>
              <Text style={[styles.cardSub, { color: theme.textMuted }]}>
                {t.insights.boostersSub}
              </Text>
              {report.topBoosters.map((item) => {
                const meta = getHabitLabel(item.habitId);
                return (
                  <CorrelationBar
                    key={item.habitId}
                    emoji={meta.emoji}
                    label={meta.label}
                    delta={item.moodDelta}
                    sampleCount={item.sampleCount}
                    confidence={item.confidence}
                  />
                );
              })}
            </View>
          )}

          {/* Top Drains */}
          {report.topDrains.length > 0 && (
            <View
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.cardTitle, { color: theme.negative }]}>
                🪫 {t.insights.drainsTitle}
              </Text>
              <Text style={[styles.cardSub, { color: theme.textMuted }]}>
                {t.insights.drainsSub}
              </Text>
              {report.topDrains.map((item) => {
                const meta = getHabitLabel(item.habitId);
                return (
                  <CorrelationBar
                    key={item.habitId}
                    emoji={meta.emoji}
                    label={meta.label}
                    delta={item.moodDelta}
                    sampleCount={item.sampleCount}
                    confidence={item.confidence}
                  />
                );
              })}
            </View>
          )}

          {/* Next-Day Lag Effect */}
          {report.lagEffects.length > 0 && (
            <View
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.primary },
              ]}
            >
              <Text style={[styles.cardTitle, { color: theme.text }]}>
                ⏳ {t.insights.lagTitle}
              </Text>
              <Text style={[styles.cardSub, { color: theme.textMuted }]}>
                {t.insights.lagSub}
              </Text>
              {report.lagEffects.map((item) => {
                const meta = getHabitLabel(item.habitId);
                const lag = item.nextDayMoodDelta ?? 0;
                return (
                  <CorrelationBar
                    key={`lag-${item.habitId}`}
                    emoji={meta.emoji}
                    label={meta.label}
                    delta={lag}
                    sampleCount={item.nextDaySampleCount}
                    confidence={item.confidence}
                    subtitle={
                      settings.language === 'pl'
                        ? `Wpływ na nastrój następnego dnia (${item.nextDaySampleCount} par dni)`
                        : `Next-day mood impact (${item.nextDaySampleCount} day pairs)`
                    }
                  />
                );
              })}
            </View>
          )}

          {/* Sleep Sweet Spot */}
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: theme.accent }]}>
              🌙 {t.insights.sleepTitle}
            </Text>

            {report.bestSleepBucket && (
              <View
                style={[
                  styles.sweetSpotBanner,
                  { backgroundColor: theme.positiveSoft },
                ]}
              >
                <Text style={[styles.sweetSpotLabel, { color: theme.positive }]}>
                  {t.insights.sleepSweetSpot}: {report.bestSleepBucket.label} (★{' '}
                  {report.bestSleepBucket.avgMood.toFixed(1)}/5)
                </Text>
              </View>
            )}

            {pearsonText && (
              <Text style={[styles.pearsonText, { color: theme.textSecondary }]}>
                {pearsonText}
              </Text>
            )}

            <View style={styles.sleepGrid}>
              {report.sleepBuckets.map((bucket) => {
                const isBest = report.bestSleepBucket?.label === bucket.label;
                const barHeight = bucket.count > 0 ? (bucket.avgMood / 5) * 100 : 8;
                return (
                  <View key={bucket.label} style={styles.sleepCol}>
                    <Text
                      style={[
                        styles.sleepAvg,
                        { color: isBest ? theme.positive : theme.textSecondary },
                      ]}
                    >
                      {bucket.count > 0 ? bucket.avgMood.toFixed(1) : '–'}
                    </Text>
                    <View
                      style={[
                        styles.sleepBarTrack,
                        { backgroundColor: theme.surfaceSoft },
                      ]}
                    >
                      <View
                        style={[
                          styles.sleepBarFill,
                          {
                            height: `${barHeight}%`,
                            backgroundColor: isBest ? theme.positive : theme.accent,
                            opacity: bucket.count > 0 ? 1 : 0.25,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.sleepBucketLabel, { color: theme.text }]}>
                      {bucket.label}
                    </Text>
                    <Text style={[styles.sleepCount, { color: theme.textMuted }]}>
                      ({bucket.count})
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Weekly Rhythm */}
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              📅 {t.insights.weekdayTitle}
            </Text>
            <View style={styles.weekRow}>
              {report.weekdayStats.map((stat) => {
                const heightPct = stat.count > 0 ? (stat.avgMood / 5) * 100 : 10;
                return (
                  <View key={stat.dayIndex} style={styles.weekCol}>
                    <Text style={[styles.weekVal, { color: theme.textSecondary }]}>
                      {stat.count > 0 ? stat.avgMood.toFixed(1) : '–'}
                    </Text>
                    <View
                      style={[
                        styles.weekTrack,
                        { backgroundColor: theme.surfaceSoft },
                      ]}
                    >
                      <View
                        style={[
                          styles.weekFill,
                          {
                            height: `${heightPct}%`,
                            backgroundColor:
                              stat.avgMood >= 4
                                ? theme.positive
                                : stat.avgMood >= 3
                                ? theme.primary
                                : theme.warning,
                            opacity: stat.count > 0 ? 1 : 0.25,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.weekDay, { color: theme.textMuted }]}>
                      {t.weekdaysShort[stat.dayIndex]}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  screenTitle: { fontSize: 26, fontWeight: '800' },
  screenSub: { fontSize: 13, marginTop: 3, marginBottom: 18 },
  emptyCard: {
    padding: 28,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
  },
  emptyEmoji: { fontSize: 38, marginBottom: 10 },
  emptyText: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  card: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  cardSub: {
    fontSize: 12,
    marginTop: 3,
    marginBottom: 8,
  },
  proTagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  proPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  proPillText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  proLockCard: {
    borderRadius: 20,
    padding: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    marginBottom: 14,
  },
  proLockTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  proLockSub: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
    marginBottom: 14,
  },
  proLockBtn: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
  },
  proLockBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  sweetSpotBanner: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
  },
  sweetSpotLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  pearsonText: {
    fontSize: 12,
    marginTop: 8,
    marginBottom: 12,
  },
  sleepGrid: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  sleepCol: {
    flex: 1,
    alignItems: 'center',
  },
  sleepAvg: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  sleepBarTrack: {
    width: '100%',
    height: 82,
    borderRadius: 10,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  sleepBarFill: {
    width: '100%',
    borderRadius: 10,
  },
  sleepBucketLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 6,
  },
  sleepCount: {
    fontSize: 10,
  },
  weekRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  weekCol: {
    flex: 1,
    alignItems: 'center',
  },
  weekVal: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
  },
  weekTrack: {
    width: '100%',
    height: 76,
    borderRadius: 10,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  weekFill: {
    width: '100%',
    borderRadius: 10,
  },
  weekDay: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 6,
  },
});
