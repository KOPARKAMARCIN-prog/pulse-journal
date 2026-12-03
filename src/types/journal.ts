export type MoodLevel = 1 | 2 | 3 | 4 | 5;
export type EnergyLevel = 1 | 2 | 3 | 4 | 5;
export type Language = 'pl' | 'en';
export type ThemeMode = 'dark' | 'light';

export type HabitCategory = 'body' | 'mind' | 'social' | 'work' | 'triggers';

export interface Habit {
  id: string;
  labelPl: string;
  labelEn: string;
  emoji: string;
  category: HabitCategory;
  isCustom?: boolean;
}

export interface JournalEntry {
  id: string;
  /** ISO date string YYYY-MM-DD */
  date: string;
  /** Timestamp of creation/update */
  updatedAt: number;
  mood: MoodLevel;
  energy: EnergyLevel;
  /** Sleep duration in hours, e.g. 7.5 */
  sleepHours: number;
  /** Selected habit/factor IDs */
  habitIds: string[];
  /** Optional 1-sentence micro-note */
  note: string;
}

export interface AppSettings {
  language: Language;
  themeMode: ThemeMode;
  hasSeenOnboarding: boolean;
  reminderEnabled: boolean;
  reminderTime: string;
  cloudSyncEnabled: boolean;
}

export interface DailySyncRecord {
  /** YYYY-MM-DD */
  date: string;
  /** 'logged' if user made an entry, 'missed' if day was skipped */
  status: 'logged' | 'missed';
  mood: MoodLevel | null;
  energy: EnergyLevel | null;
  sleepHours: number | null;
  habitIds: string[];
  syncedAt: number;
}

export interface MonthlySurveyResponse {
  /** YYYY-MM */
  monthKey: string;
  submittedAt: number;
  overallRating: MoodLevel;
  biggestWinId: string;
  nextMonthGoalId: string;
  reflectionNote: string;
}

export interface GlobalCommunityStats {
  monthKey: string;
  activeUsersCount: number;
  avgMood: number;
  avgMoodMonthlyChange: number;
  avgEnergy: number;
  avgSleepHours: number;
  avgConsistencyPct: number;
  topGlobalBoosters: Array<{ habitId: string; avgDelta: number }>;
  topGlobalDrains: Array<{ habitId: string; avgDelta: number }>;
  source: 'cloud' | 'local_benchmark';
}

export interface MonthlySummaryReport {
  monthKey: string;
  totalDaysTracked: number;
  loggedDays: number;
  missedDays: number;
  consistencyPct: number;
  avgMood: number;
  avgEnergy: number;
  avgSleep: number;
  /** Mood change: last third of month minus first third of month */
  moodProgressDelta: number | null;
  energyProgressDelta: number | null;
  sleepProgressDelta: number | null;
  bestDay: JournalEntry | null;
  hardestDay: JournalEntry | null;
  mostFrequentHabitId: string | null;
  dailyTimeline: DailySyncRecord[];
  percentileVsGlobal: number;
}

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface HabitCorrelation {
  habitId: string;
  sampleCount: number;
  /** Average mood on days with this habit minus days without it */
  moodDelta: number;
  /** Average energy on days with this habit minus days without it */
  energyDelta: number;
  /** Next-day mood delta (lag effect: habit on day T -> mood on day T+1) */
  nextDayMoodDelta: number | null;
  nextDaySampleCount: number;
  confidence: ConfidenceLevel;
}

export interface SleepBucketStat {
  label: string;
  minHours: number;
  maxHours: number;
  avgMood: number;
  avgEnergy: number;
  count: number;
}

export interface WeekdayStat {
  /** 0 = Mon, 6 = Sun */
  dayIndex: number;
  avgMood: number;
  avgEnergy: number;
  count: number;
}

export interface CorrelationReport {
  totalEntries: number;
  currentStreak: number;
  longestStreak: number;
  avgMood7d: number;
  avgMoodPrev7d: number | null;
  avgEnergy7d: number;
  avgSleep7d: number;
  sleepMoodPearsonR: number | null;
  bestSleepBucket: SleepBucketStat | null;
  sleepBuckets: SleepBucketStat[];
  topBoosters: HabitCorrelation[];
  topDrains: HabitCorrelation[];
  lagEffects: HabitCorrelation[];
  weekdayStats: WeekdayStat[];
}
