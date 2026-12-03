import {
  ConfidenceLevel,
  CorrelationReport,
  Habit,
  HabitCorrelation,
  JournalEntry,
  SleepBucketStat,
  WeekdayStat,
} from '../types/journal';

function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((acc, v) => acc + v, 0) / values.length;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function parseDateUTC(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function addDaysISO(isoDate: string, days: number): string {
  const dt = parseDateUTC(isoDate);
  dt.setUTCDate(dt.getUTCDate() + days);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Computes Pearson correlation coefficient r between two numeric arrays.
 */
export function pearsonCorrelation(xs: number[], ys: number[]): number | null {
  if (xs.length < 4 || xs.length !== ys.length) return null;
  const mx = mean(xs);
  const my = mean(ys);
  let num = 0;
  let denX = 0;
  let denY = 0;
  for (let i = 0; i < xs.length; i++) {
    const dx = xs[i] - mx;
    const dy = ys[i] - my;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  const den = Math.sqrt(denX * denY);
  if (den === 0) return null;
  return round2(num / den);
}

function getConfidence(sampleCount: number, total: number): ConfidenceLevel {
  if (sampleCount >= 5 && total >= 12) return 'high';
  if (sampleCount >= 3 && total >= 6) return 'medium';
  return 'low';
}

function computeStreaks(sortedDesc: JournalEntry[]): { current: number; longest: number } {
  if (sortedDesc.length === 0) return { current: 0, longest: 0 };

  const uniqueDates = Array.from(new Set(sortedDesc.map((e) => e.date))).sort(); // asc
  let longest = 1;
  let run = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    const expectedNext = addDaysISO(uniqueDates[i - 1], 1);
    if (uniqueDates[i] === expectedNext) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  // Current streak counts back from today or yesterday
  const dateSet = new Set(uniqueDates);
  const today = getTodayISO();
  const yesterday = addDaysISO(today, -1);

  let cursor = dateSet.has(today) ? today : dateSet.has(yesterday) ? yesterday : null;
  let current = 0;
  while (cursor && dateSet.has(cursor)) {
    current += 1;
    cursor = addDaysISO(cursor, -1);
  }

  return { current, longest };
}

export function buildCorrelationReport(
  entries: JournalEntry[],
  habits: Habit[]
): CorrelationReport {
  const sortedDesc = [...entries].sort((a, b) => (a.date < b.date ? 1 : -1));
  const entryByDate = new Map<string, JournalEntry>();
  for (const e of sortedDesc) {
    entryByDate.set(e.date, e);
  }

  const { current: currentStreak, longest: longestStreak } = computeStreaks(sortedDesc);

  const last7 = sortedDesc.slice(0, 7);
  const prev7 = sortedDesc.slice(7, 14);

  const avgMood7d = round2(mean(last7.map((e) => e.mood)));
  const avgMoodPrev7d = prev7.length >= 3 ? round2(mean(prev7.map((e) => e.mood))) : null;
  const avgEnergy7d = round2(mean(last7.map((e) => e.energy)));
  const avgSleep7d = round2(mean(last7.map((e) => e.sleepHours)));

  // Sleep Pearson correlation
  const sleepMoodPearsonR = pearsonCorrelation(
    sortedDesc.map((e) => e.sleepHours),
    sortedDesc.map((e) => e.mood)
  );

  // Sleep Buckets
  const bucketDefs = [
    { label: '< 6h', minHours: 0, maxHours: 5.99 },
    { label: '6–7h', minHours: 6, maxHours: 7.24 },
    { label: '7.5–8.5h', minHours: 7.25, maxHours: 8.5 },
    { label: '> 8.5h', minHours: 8.51, maxHours: 24 },
  ];

  const sleepBuckets: SleepBucketStat[] = bucketDefs.map((b) => {
    const matched = sortedDesc.filter(
      (e) => e.sleepHours >= b.minHours && e.sleepHours <= b.maxHours
    );
    return {
      label: b.label,
      minHours: b.minHours,
      maxHours: b.maxHours,
      avgMood: round2(mean(matched.map((e) => e.mood))),
      avgEnergy: round2(mean(matched.map((e) => e.energy))),
      count: matched.length,
    };
  });

  const populatedBuckets = sleepBuckets.filter((b) => b.count >= 2);
  const bestSleepBucket =
    populatedBuckets.length > 0
      ? populatedBuckets.reduce((best, curr) =>
          curr.avgMood > best.avgMood ? curr : best
        )
      : null;

  // Habit same-day & next-day lag correlations
  const habitStats: HabitCorrelation[] = [];

  if (sortedDesc.length >= 5) {
    for (const habit of habits) {
      const withHabit = sortedDesc.filter((e) => e.habitIds.includes(habit.id));
      const withoutHabit = sortedDesc.filter((e) => !e.habitIds.includes(habit.id));

      if (withHabit.length >= 2 && withoutHabit.length >= 2) {
        const moodDelta = round2(
          mean(withHabit.map((e) => e.mood)) - mean(withoutHabit.map((e) => e.mood))
        );
        const energyDelta = round2(
          mean(withHabit.map((e) => e.energy)) - mean(withoutHabit.map((e) => e.energy))
        );

        // Next-day lag effect: habit logged on day T -> mood on day T+1
        const nextDayWith: number[] = [];
        const nextDayWithout: number[] = [];

        for (const e of sortedDesc) {
          const nextEntry = entryByDate.get(addDaysISO(e.date, 1));
          if (!nextEntry) continue;
          if (e.habitIds.includes(habit.id)) {
            nextDayWith.push(nextEntry.mood);
          } else {
            nextDayWithout.push(nextEntry.mood);
          }
        }

        const nextDayMoodDelta =
          nextDayWith.length >= 2 && nextDayWithout.length >= 2
            ? round2(mean(nextDayWith) - mean(nextDayWithout))
            : null;

        habitStats.push({
          habitId: habit.id,
          sampleCount: withHabit.length,
          moodDelta,
          energyDelta,
          nextDayMoodDelta,
          nextDaySampleCount: nextDayWith.length,
          confidence: getConfidence(withHabit.length, sortedDesc.length),
        });
      }
    }
  }

  const topBoosters = habitStats
    .filter((h) => h.moodDelta >= 0.25)
    .sort((a, b) => b.moodDelta - a.moodDelta)
    .slice(0, 5);

  const topDrains = habitStats
    .filter((h) => h.moodDelta <= -0.25)
    .sort((a, b) => a.moodDelta - b.moodDelta)
    .slice(0, 5);

  const lagEffects = habitStats
    .filter((h) => h.nextDayMoodDelta !== null && Math.abs(h.nextDayMoodDelta) >= 0.45)
    .sort(
      (a, b) =>
        Math.abs(b.nextDayMoodDelta ?? 0) - Math.abs(a.nextDayMoodDelta ?? 0)
    )
    .slice(0, 4);

  // Weekday rhythm (0 = Mon ... 6 = Sun)
  const weekdayGroups: JournalEntry[][] = [[], [], [], [], [], [], []];
  for (const e of sortedDesc) {
    const utcDay = parseDateUTC(e.date).getUTCDay(); // 0=Sun..6=Sat
    const monFirst = (utcDay + 6) % 7;
    weekdayGroups[monFirst].push(e);
  }

  const weekdayStats: WeekdayStat[] = weekdayGroups.map((group, dayIndex) => ({
    dayIndex,
    avgMood: round2(mean(group.map((e) => e.mood))),
    avgEnergy: round2(mean(group.map((e) => e.energy))),
    count: group.length,
  }));

  return {
    totalEntries: sortedDesc.length,
    currentStreak,
    longestStreak,
    avgMood7d,
    avgMoodPrev7d,
    avgEnergy7d,
    avgSleep7d,
    sleepMoodPearsonR,
    bestSleepBucket,
    sleepBuckets,
    topBoosters,
    topDrains,
    lagEffects,
    weekdayStats,
  };
}
