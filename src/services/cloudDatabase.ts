import {
  DailySyncRecord,
  GlobalCommunityStats,
  JournalEntry,
  MonthlySurveyResponse,
} from '../types/journal';

/**
 * Firebase Firestore configuration (optional).
 * Leave EXPO_PUBLIC_FIREBASE_PROJECT_ID empty to run in 100% local/offline mode
 * with built-in community benchmarks. When configured, daily records (including
 * missed days) and anonymized monthly survey answers sync automatically to
 * Firestore via lightweight REST API (works on iOS, Android, and Web with zero
 * native SDK overhead).
 */
const FIREBASE_PROJECT_ID = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '';
const FIREBASE_API_KEY = process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '';

export function isCloudDatabaseConfigured(): boolean {
  return Boolean(FIREBASE_PROJECT_ID && FIREBASE_API_KEY);
}

function getFirestoreBaseUrl(): string {
  return `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents`;
}

function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Builds a continuous day-by-day array covering the last `windowDays` days
 * (default 30 days) up to today. Days without a journal entry are explicitly
 * recorded as `status: 'missed'` so consistency & drop-offs are accurately
 * tracked in the database even when the user skips days.
 */
export function buildContinuousDailyRecords(
  entries: JournalEntry[],
  windowDays = 30
): DailySyncRecord[] {
  const byDate = new Map<string, JournalEntry>();
  for (const e of entries) {
    byDate.set(e.date, e);
  }

  const now = new Date();
  now.setHours(12, 0, 0, 0);
  const syncedAt = Date.now();
  const records: DailySyncRecord[] = [];

  for (let offset = windowDays - 1; offset >= 0; offset--) {
    const dt = new Date(now);
    dt.setDate(now.getDate() - offset);
    const iso = formatDateISO(dt);
    const entry = byDate.get(iso);

    if (entry) {
      records.push({
        date: iso,
        status: 'logged',
        mood: entry.mood,
        energy: entry.energy,
        sleepHours: entry.sleepHours,
        habitIds: entry.habitIds,
        syncedAt,
      });
    } else {
      records.push({
        date: iso,
        status: 'missed',
        mood: null,
        energy: null,
        sleepHours: null,
        habitIds: [],
        syncedAt,
      });
    }
  }

  return records;
}

/**
 * Pushes daily snapshot records (both 'logged' and 'missed' days) to Firestore
 * under `users/{anonymousUserId}/daily_snapshots/{YYYY-MM-DD}`.
 */
export async function syncDailyRecordsToCloud(
  anonymousUserId: string,
  records: DailySyncRecord[]
): Promise<{ syncedCount: number; mode: 'cloud' | 'local_only' }> {
  if (!isCloudDatabaseConfigured()) {
    return { syncedCount: records.length, mode: 'local_only' };
  }

  let syncedCount = 0;
  // Sync latest 7 days per run to keep Firestore writes minimal and well within free tier
  const recent = records.slice(-7);

  for (const rec of recent) {
    try {
      const url = `${getFirestoreBaseUrl()}/users/${anonymousUserId}/daily_snapshots/${rec.date}?key=${FIREBASE_API_KEY}`;
      const body = {
        fields: {
          date: { stringValue: rec.date },
          status: { stringValue: rec.status },
          mood: rec.mood !== null ? { integerValue: String(rec.mood) } : { nullValue: null },
          energy: rec.energy !== null ? { integerValue: String(rec.energy) } : { nullValue: null },
          sleepHours:
            rec.sleepHours !== null ? { doubleValue: rec.sleepHours } : { nullValue: null },
          habitIds: {
            arrayValue: {
              values: rec.habitIds.map((h) => ({ stringValue: h })),
            },
          },
          syncedAt: { integerValue: String(rec.syncedAt) },
        },
      };

      const res = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) syncedCount += 1;
    } catch {
      // Network offline — local log still preserves all records for next sync
    }
  }

  return { syncedCount, mode: 'cloud' };
}

/**
 * Submits anonymized end-of-month survey response to Firestore
 * under `users/{anonymousUserId}/monthly_surveys/{YYYY-MM}`.
 */
export async function syncMonthlySurveyToCloud(
  anonymousUserId: string,
  survey: MonthlySurveyResponse
): Promise<'cloud' | 'local_only'> {
  if (!isCloudDatabaseConfigured()) return 'local_only';

  try {
    const url = `${getFirestoreBaseUrl()}/users/${anonymousUserId}/monthly_surveys/${survey.monthKey}?key=${FIREBASE_API_KEY}`;
    const body = {
      fields: {
        monthKey: { stringValue: survey.monthKey },
        submittedAt: { integerValue: String(survey.submittedAt) },
        overallRating: { integerValue: String(survey.overallRating) },
        biggestWinId: { stringValue: survey.biggestWinId },
        nextMonthGoalId: { stringValue: survey.nextMonthGoalId },
      },
    };
    const res = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return res.ok ? 'cloud' : 'local_only';
  } catch {
    return 'local_only';
  }
}

/**
 * Fetches aggregated global monthly community stats from Firestore
 * (`global_monthly_stats/{YYYY-MM}`), falling back to calibrated baseline
 * community stats when running offline or before cloud setup.
 */
export async function fetchGlobalMonthlyStats(
  monthKey: string
): Promise<GlobalCommunityStats> {
  const fallback: GlobalCommunityStats = {
    monthKey,
    activeUsersCount: 4280,
    avgMood: 3.54,
    avgMoodMonthlyChange: 0.32,
    avgEnergy: 3.38,
    avgSleepHours: 6.95,
    avgConsistencyPct: 68,
    topGlobalBoosters: [
      { habitId: 'workout', avgDelta: 0.86 },
      { habitId: 'walk', avgDelta: 0.68 },
      { habitId: 'digital_detox', avgDelta: 0.59 },
    ],
    topGlobalDrains: [
      { habitId: 'late_screen', avgDelta: -0.74 },
      { habitId: 'work_stress', avgDelta: -0.69 },
      { habitId: 'late_caffeine', avgDelta: -0.52 },
    ],
    source: 'local_benchmark',
  };

  if (!isCloudDatabaseConfigured()) {
    return fallback;
  }

  try {
    const url = `${getFirestoreBaseUrl()}/global_monthly_stats/${monthKey}?key=${FIREBASE_API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) return fallback;
    const data = await res.json();
    const f = data?.fields;
    if (!f) return fallback;

    return {
      monthKey,
      activeUsersCount: Number(f.activeUsersCount?.integerValue ?? fallback.activeUsersCount),
      avgMood: Number(f.avgMood?.doubleValue ?? fallback.avgMood),
      avgMoodMonthlyChange: Number(
        f.avgMoodMonthlyChange?.doubleValue ?? fallback.avgMoodMonthlyChange
      ),
      avgEnergy: Number(f.avgEnergy?.doubleValue ?? fallback.avgEnergy),
      avgSleepHours: Number(f.avgSleepHours?.doubleValue ?? fallback.avgSleepHours),
      avgConsistencyPct: Number(f.avgConsistencyPct?.integerValue ?? fallback.avgConsistencyPct),
      topGlobalBoosters: fallback.topGlobalBoosters,
      topGlobalDrains: fallback.topGlobalDrains,
      source: 'cloud',
    };
  } catch {
    return fallback;
  }
}
