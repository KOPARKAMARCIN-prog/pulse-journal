import {
  DailySyncRecord,
  GlobalCommunityStats,
  JournalEntry,
  MonthlySummaryReport,
} from '../types/journal';

function mean(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * Returns true during the last 3 days of the calendar month
 * (when the end-of-month survey prompt highlights automatically).
 */
export function isEndOfMonthWindow(): boolean {
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return now.getDate() >= daysInMonth - 2;
}

export function buildMonthlySummaryReport(
  entries: JournalEntry[],
  dailyTimeline: DailySyncRecord[],
  globalStats: GlobalCommunityStats
): MonthlySummaryReport {
  const monthKey = getCurrentMonthKey();

  const totalDaysTracked = dailyTimeline.length;
  const loggedRecords = dailyTimeline.filter((r) => r.status === 'logged');
  const loggedDays = loggedRecords.length;
  const missedDays = totalDaysTracked - loggedDays;
  const consistencyPct =
    totalDaysTracked > 0 ? Math.round((loggedDays / totalDaysTracked) * 100) : 0;

  // Match entries within the 30-day window chronologically (oldest -> newest)
  const timelineDates = new Set(dailyTimeline.map((r) => r.date));
  const windowEntries = entries
    .filter((e) => timelineDates.has(e.date))
    .sort((a, b) => (a.date > b.date ? 1 : -1));

  const avgMood = round2(mean(windowEntries.map((e) => e.mood)));
  const avgEnergy = round2(mean(windowEntries.map((e) => e.energy)));
  const avgSleep = round2(mean(windowEntries.map((e) => e.sleepHours)));

  // Compare first half vs second half of the 30-day window to quantify monthly progress
  let moodProgressDelta: number | null = null;
  let energyProgressDelta: number | null = null;
  let sleepProgressDelta: number | null = null;

  if (windowEntries.length >= 6) {
    const split = Math.floor(windowEntries.length / 2);
    const early = windowEntries.slice(0, split);
    const late = windowEntries.slice(split);

    moodProgressDelta = round2(
      mean(late.map((e) => e.mood)) - mean(early.map((e) => e.mood))
    );
    energyProgressDelta = round2(
      mean(late.map((e) => e.energy)) - mean(early.map((e) => e.energy))
    );
    sleepProgressDelta = round2(
      mean(late.map((e) => e.sleepHours)) - mean(early.map((e) => e.sleepHours))
    );
  }

  // Best & hardest day
  let bestDay: JournalEntry | null = null;
  let hardestDay: JournalEntry | null = null;
  for (const e of windowEntries) {
    if (!bestDay || e.mood > bestDay.mood || (e.mood === bestDay.mood && e.energy > bestDay.energy)) {
      bestDay = e;
    }
    if (
      !hardestDay ||
      e.mood < hardestDay.mood ||
      (e.mood === hardestDay.mood && e.energy < hardestDay.energy)
    ) {
      hardestDay = e;
    }
  }

  // Most frequent habit
  const habitFreq = new Map<string, number>();
  for (const e of windowEntries) {
    for (const h of e.habitIds) {
      habitFreq.set(h, (habitFreq.get(h) ?? 0) + 1);
    }
  }
  let mostFrequentHabitId: string | null = null;
  let maxFreq = 0;
  for (const [hid, count] of habitFreq.entries()) {
    if (count > maxFreq) {
      maxFreq = count;
      mostFrequentHabitId = hid;
    }
  }

  // Approximate percentile vs global community average (normal-like mapping)
  const diff = avgMood - globalStats.avgMood;
  const rawPct = Math.round(50 + diff * 35);
  const percentileVsGlobal = Math.max(5, Math.min(98, rawPct));

  return {
    monthKey,
    totalDaysTracked,
    loggedDays,
    missedDays,
    consistencyPct,
    avgMood,
    avgEnergy,
    avgSleep,
    moodProgressDelta,
    energyProgressDelta,
    sleepProgressDelta,
    bestDay,
    hardestDay,
    mostFrequentHabitId,
    dailyTimeline,
    percentileVsGlobal,
  };
}
