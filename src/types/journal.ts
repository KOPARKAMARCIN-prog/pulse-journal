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
