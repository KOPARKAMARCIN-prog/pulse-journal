import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings, Habit, JournalEntry } from '../types/journal';

const KEYS = {
  ENTRIES: '@pulsejournal/entries_v1',
  HABITS: '@pulsejournal/habits_v1',
  SETTINGS: '@pulsejournal/settings_v1',
  INITIALIZED: '@pulsejournal/initialized_v1',
};

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'pl',
  themeMode: 'dark',
  hasSeenOnboarding: false,
  reminderEnabled: true,
  reminderTime: '21:00',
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
