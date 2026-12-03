import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_HABITS } from '../data/defaultHabits';
import { generateDemoEntries } from '../data/demoData';
import { buildCorrelationReport, getTodayISO } from '../engine/correlations';
import {
  cancelDailyReminder,
  ReminderScheduleResult,
  scheduleDailyReminder,
  sendTestReminder,
} from '../notifications/dailyReminder';
import { getT } from '../i18n/translations';
import {
  buildExportPayload,
  DEFAULT_SETTINGS,
  loadInitialState,
  saveEntries,
  saveHabits,
  saveSettings,
} from '../storage/journalStorage';
import { getTheme, ThemeColors } from '../theme/theme';
import {
  AppSettings,
  CorrelationReport,
  Habit,
  HabitCategory,
  JournalEntry,
} from '../types/journal';

interface JournalContextValue {
  isLoading: boolean;
  entries: JournalEntry[];
  habits: Habit[];
  settings: AppSettings;
  theme: ThemeColors;
  t: ReturnType<typeof getT>;
  report: CorrelationReport;
  todayEntry: JournalEntry | undefined;
  upsertEntry: (entry: Omit<JournalEntry, 'id' | 'updatedAt'> & { id?: string }) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  addCustomHabit: (label: string, emoji: string, category: HabitCategory) => Promise<void>;
  removeCustomHabit: (habitId: string) => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  configureReminder: (enabled: boolean, time?: string) => Promise<ReminderScheduleResult>;
  triggerTestReminder: () => Promise<ReminderScheduleResult>;
  loadDemoDataset: () => Promise<void>;
  clearAllEntries: () => Promise<void>;
  getExportJson: () => string;
  getHabitLabel: (habitId: string) => { label: string; emoji: string };
}

const JournalContext = createContext<JournalContextValue | null>(null);

export const JournalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [habits, setHabits] = useState<Habit[]>(DEFAULT_HABITS);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let active = true;
    (async () => {
      const state = await loadInitialState();
      if (!active) return;

      if (state.isFirstLaunch) {
        const demo = generateDemoEntries();
        setEntries(demo);
        setHabits(DEFAULT_HABITS);
        setSettings(state.settings);
        await Promise.all([
          saveEntries(demo),
          saveHabits(DEFAULT_HABITS),
          saveSettings(state.settings),
        ]);
      } else {
        setEntries(state.entries ?? []);
        setHabits(state.habits ?? DEFAULT_HABITS);
        setSettings(state.settings);
      }
      setIsLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const theme = useMemo(() => getTheme(settings.themeMode), [settings.themeMode]);
  const t = useMemo(() => getT(settings.language), [settings.language]);

  const sortedEntries = useMemo(
    () => [...entries].sort((a, b) => (a.date < b.date ? 1 : -1)),
    [entries]
  );

  const report = useMemo(
    () => buildCorrelationReport(sortedEntries, habits),
    [sortedEntries, habits]
  );

  const todayISO = getTodayISO();
  const todayEntry = useMemo(
    () => sortedEntries.find((e) => e.date === todayISO),
    [sortedEntries, todayISO]
  );

  const upsertEntry = async (
    draft: Omit<JournalEntry, 'id' | 'updatedAt'> & { id?: string }
  ) => {
    const now = Date.now();
    const existingIdx = entries.findIndex(
      (e) => (draft.id && e.id === draft.id) || e.date === draft.date
    );
    let next: JournalEntry[];
    if (existingIdx >= 0) {
      const updated: JournalEntry = {
        ...entries[existingIdx],
        ...draft,
        id: entries[existingIdx].id,
        updatedAt: now,
      };
      next = [...entries];
      next[existingIdx] = updated;
    } else {
      const created: JournalEntry = {
        ...draft,
        id: `entry-${now}`,
        updatedAt: now,
      };
      next = [created, ...entries];
    }
    setEntries(next);
    await saveEntries(next);
  };

  const deleteEntry = async (id: string) => {
    const next = entries.filter((e) => e.id !== id);
    setEntries(next);
    await saveEntries(next);
  };

  const addCustomHabit = async (label: string, emoji: string, category: HabitCategory) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    const newHabit: Habit = {
      id: `custom-${Date.now()}`,
      labelPl: trimmed,
      labelEn: trimmed,
      emoji: emoji || '✨',
      category,
      isCustom: true,
    };
    const next = [...habits, newHabit];
    setHabits(next);
    await saveHabits(next);
  };

  const removeCustomHabit = async (habitId: string) => {
    const next = habits.filter((h) => h.id !== habitId);
    setHabits(next);
    await saveHabits(next);
  };

  const updateSettings = async (patch: Partial<AppSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    await saveSettings(next);
    // Re-sync daily reminder text if language changed while reminder is active
    if (patch.language && next.reminderEnabled) {
      await scheduleDailyReminder(next.reminderTime, next.language);
    }
  };

  const configureReminder = async (
    enabled: boolean,
    time?: string
  ): Promise<ReminderScheduleResult> => {
    const nextTime = time ?? settings.reminderTime;
    const nextSettings: AppSettings = {
      ...settings,
      reminderEnabled: enabled,
      reminderTime: nextTime,
    };
    setSettings(nextSettings);
    await saveSettings(nextSettings);

    if (!enabled) {
      await cancelDailyReminder();
      return { ok: true };
    }
    return scheduleDailyReminder(nextTime, nextSettings.language);
  };

  const triggerTestReminder = async (): Promise<ReminderScheduleResult> => {
    return sendTestReminder(settings.language);
  };

  const loadDemoDataset = async () => {
    const demo = generateDemoEntries();
    setEntries(demo);
    await saveEntries(demo);
  };

  const clearAllEntries = async () => {
    setEntries([]);
    await saveEntries([]);
  };

  const getExportJson = () => buildExportPayload(sortedEntries, habits);

  const getHabitLabel = (habitId: string) => {
    const found = habits.find((h) => h.id === habitId);
    if (!found) return { label: habitId, emoji: '•' };
    return {
      label: settings.language === 'pl' ? found.labelPl : found.labelEn,
      emoji: found.emoji,
    };
  };

  return (
    <JournalContext.Provider
      value={{
        isLoading,
        entries: sortedEntries,
        habits,
        settings,
        theme,
        t,
        report,
        todayEntry,
        upsertEntry,
        deleteEntry,
        addCustomHabit,
        removeCustomHabit,
        updateSettings,
        configureReminder,
        triggerTestReminder,
        loadDemoDataset,
        clearAllEntries,
        getExportJson,
        getHabitLabel,
      }}
    >
      {children}
    </JournalContext.Provider>
  );
};

export function useJournal(): JournalContextValue {
  const ctx = useContext(JournalContext);
  if (!ctx) {
    throw new Error('useJournal must be used within a JournalProvider');
  }
  return ctx;
}
