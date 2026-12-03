import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AppSettings,
  DailySyncRecord,
  Habit,
  JournalEntry,
  MonthlySurveyResponse,
} from '../types/journal';

const KEYS = {
  ENTRIES: '@pulsejournal/entries_v1',
  HABITS: '@pulsejournal/habits_v1',
  SETTINGS: '@pulsejournal/settings_v1',
  INITIALIZED: '@pulsejournal/initialized_v1',
  ANON_USER_ID: '@pulsejournal/anon_uid_v1',
  DAILY_SYNC_LOG: '@pulsejournal/daily_sync_log_v1',
  MONTHLY_SURVEYS: '@pulsejournal/monthly_surveys_v1',
  LAST_SYNC_AT: '@pulsejournal/last_sync_at_v1',
};

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'pl',
  themeMode: 'dark',
  hasSeenOnboarding: false,
  reminderEnabled: true,
  reminderTime: '21:00',
  cloudSyncEnabled: true,
};

export async function loadInitialState(): Promise<{
  entries: JournalEntry[] | null;
  habits: Habit[] | null;
  settings: AppSettings;
  isFirstLaunch: boolean;
}> {
  try {
    const [entriesRaw, habitsRaw, settingsRaw, initRaw] = await Promise.all([
      AsyncStorage.getItem(KEYS.ENTRIES),
      AsyncStorage.getItem(KEYS.HABITS),
      AsyncStorage.getItem(KEYS.SETTINGS),
      AsyncStorage.getItem(KEYS.INITIALIZED),
    ]);

    return {
      entries: entriesRaw ? (JSON.parse(entriesRaw) as JournalEntry[]) : null,
      habits: habitsRaw ? (JSON.parse(habitsRaw) as Habit[]) : null,
      settings: settingsRaw
        ? { ...DEFAULT_SETTINGS, ...(JSON.parse(settingsRaw) as Partial<AppSettings>) }
        : DEFAULT_SETTINGS,
      isFirstLaunch: initRaw !== 'true',
    };
  } catch {
    return {
      entries: null,
      habits: null,
      settings: DEFAULT_SETTINGS,
      isFirstLaunch: true,
    };
  }
}

export async function saveEntries(entries: JournalEntry[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.ENTRIES, JSON.stringify(entries));
  await AsyncStorage.setItem(KEYS.INITIALIZED, 'true');
}

export async function saveHabits(habits: Habit[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.HABITS, JSON.stringify(habits));
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export async function getOrCreateAnonymousUserId(): Promise<string> {
  const existing = await AsyncStorage.getItem(KEYS.ANON_USER_ID);
  if (existing) return existing;
  const generated = `pj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  await AsyncStorage.setItem(KEYS.ANON_USER_ID, generated);
  return generated;
}

export async function loadDailySyncLog(): Promise<DailySyncRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.DAILY_SYNC_LOG);
    return raw ? (JSON.parse(raw) as DailySyncRecord[]) : [];
  } catch {
    return [];
  }
}

export async function saveDailySyncLog(records: DailySyncRecord[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.DAILY_SYNC_LOG, JSON.stringify(records));
  await AsyncStorage.setItem(KEYS.LAST_SYNC_AT, String(Date.now()));
}

export async function loadLastSyncAt(): Promise<number | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.LAST_SYNC_AT);
    return raw ? Number(raw) : null;
  } catch {
    return null;
  }
}

export async function loadMonthlySurveys(): Promise<MonthlySurveyResponse[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.MONTHLY_SURVEYS);
    return raw ? (JSON.parse(raw) as MonthlySurveyResponse[]) : [];
  } catch {
    return [];
  }
}

export async function saveMonthlySurveys(surveys: MonthlySurveyResponse[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.MONTHLY_SURVEYS, JSON.stringify(surveys));
}

export function buildExportPayload(entries: JournalEntry[], habits: Habit[]): string {
  return JSON.stringify(
    {
      app: 'PulseJournal',
      exportedAt: new Date().toISOString(),
      entriesCount: entries.length,
      habits,
      entries,
    },
    null,
    2
  );
}
