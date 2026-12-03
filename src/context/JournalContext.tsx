import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_HABITS } from '../data/defaultHabits';
import { generateDemoEntries } from '../data/demoData';
import { buildCorrelationReport, getTodayISO } from '../engine/correlations';
import {
  buildMonthlySummaryReport,
  getCurrentMonthKey,
} from '../engine/monthlyReport';
import { getT } from '../i18n/translations';
import {
  cancelDailyReminder,
  ReminderScheduleResult,
  scheduleDailyReminder,
  sendTestReminder,
} from '../notifications/dailyReminder';
import {
  buildContinuousDailyRecords,
  fetchGlobalMonthlyStats,
  syncDailyRecordsToCloud,
  syncMonthlySurveyToCloud,
} from '../services/cloudDatabase';
import {
  buildExportPayload,
  DEFAULT_SETTINGS,
  getOrCreateAnonymousUserId,
  loadDailySyncLog,
  loadInitialState,
  loadLastSyncAt,
  loadMonthlySurveys,
  saveDailySyncLog,
  saveEntries,
  saveHabits,
  saveMonthlySurveys,
  saveSettings,
} from '../storage/journalStorage';
import { getTheme, ThemeColors } from '../theme/theme';
import {
  AppSettings,
  CorrelationReport,
  DailySyncRecord,
  GlobalCommunityStats,
  Habit,
  HabitCategory,
  JournalEntry,
  MonthlySummaryReport,
  MonthlySurveyResponse,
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
  dailySyncLog: DailySyncRecord[];
  lastSyncAt: number | null;
  globalStats: GlobalCommunityStats;
  monthlyReport: MonthlySummaryReport;
  currentMonthSurvey: MonthlySurveyResponse | undefined;
  upsertEntry: (entry: Omit<JournalEntry, 'id' | 'updatedAt'> & { id?: string }) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  addCustomHabit: (label: string, emoji: string, category: HabitCategory) => Promise<void>;
  removeCustomHabit: (habitId: string) => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  configureReminder: (enabled: boolean, time?: string) => Promise<ReminderScheduleResult>;
  triggerTestReminder: () => Promise<ReminderScheduleResult>;
  runDailyDatabaseSync: () => Promise<{ syncedCount: number; mode: 'cloud' | 'local_only' }>;
  submitMonthlySurvey: (
    draft: Omit<MonthlySurveyResponse, 'monthKey' | 'submittedAt'>
  ) => Promise<void>;
  loadDemoDataset: () => Promise<void>;
  clearAllEntries: () => Promise<void>;
  getExportJson: () => string;
  getHabitLabel: (habitId: string) => { label: string; emoji: string };
}

const DEFAULT_GLOBAL_STATS: GlobalCommunityStats = {
  monthKey: getCurrentMonthKey(),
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

const JournalContext = createContext<JournalContextValue | null>(null);

export const JournalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [habits, setHabits] = useState<Habit[]>(DEFAULT_HABITS);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [anonUserId, setAnonUserId] = useState<string>('');
  const [dailySyncLog, setDailySyncLog] = useState<DailySyncRecord[]>([]);
  const [lastSyncAt, setLastSyncAt] = useState<number | null>(null);
  const [monthlySurveys, setMonthlySurveys] = useState<MonthlySurveyResponse[]>([]);
  const [globalStats, setGlobalStats] = useState<GlobalCommunityStats>(DEFAULT_GLOBAL_STATS);

  const performSync = async (
    currentEntries: JournalEntry[],
    uid: string,
    cloudEnabled: boolean
  ) => {
    const continuous = buildContinuousDailyRecords(currentEntries, 30);
    setDailySyncLog(continuous);
    await saveDailySyncLog(continuous);
    setLastSyncAt(Date.now());

    if (cloudEnabled && uid) {
      return syncDailyRecordsToCloud(uid, continuous);
    }
    return { syncedCount: continuous.length, mode: 'local_only' as const };
  };

  useEffect(() => {
    let active = true;
    (async () => {
      const [state, uid, savedSurveys, savedLog, savedSyncAt] = await Promise.all([
        loadInitialState(),
        getOrCreateAnonymousUserId(),
        loadMonthlySurveys(),
        loadDailySyncLog(),
        loadLastSyncAt(),
      ]);
      if (!active) return;

      setAnonUserId(uid);
      setMonthlySurveys(savedSurveys);
      if (savedLog.length > 0) setDailySyncLog(savedLog);
      if (savedSyncAt) setLastSyncAt(savedSyncAt);

      let initialEntries: JournalEntry[];
      if (state.isFirstLaunch) {
        initialEntries = generateDemoEntries();
        setEntries(initialEntries);
        setHabits(DEFAULT_HABITS);
        setSettings(state.settings);
        await Promise.all([
          saveEntries(initialEntries),
          saveHabits(DEFAULT_HABITS),
          saveSettings(state.settings),
        ]);
      } else {
        initialEntries = state.entries ?? [];
        setEntries(initialEntries);
        setHabits(state.habits ?? DEFAULT_HABITS);
        setSettings(state.settings);
      }

      // Automatically capture today & any missed days into the database on launch
      await performSync(initialEntries, uid, state.settings.cloudSyncEnabled);

      // Load global community benchmarks for the current month
      const gStats = await fetchGlobalMonthlyStats(getCurrentMonthKey());
      if (active) setGlobalStats(gStats);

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

  const monthlyReport = useMemo(
    () => buildMonthlySummaryReport(sortedEntries, dailySyncLog, globalStats),
    [sortedEntries, dailySyncLog, globalStats]
  );

  const currentMonthKey = getCurrentMonthKey();
  const currentMonthSurvey = useMemo(
    () => monthlySurveys.find((s) => s.monthKey === currentMonthKey),
    [monthlySurveys, currentMonthKey]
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
    await performSync(next, anonUserId, settings.cloudSyncEnabled);
  };

  const deleteEntry = async (id: string) => {
    const next = entries.filter((e) => e.id !== id);
    setEntries(next);
    await saveEntries(next);
    await performSync(next, anonUserId, settings.cloudSyncEnabled);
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

  const runDailyDatabaseSync = async () => {
    return performSync(sortedEntries, anonUserId, settings.cloudSyncEnabled);
  };

  const submitMonthlySurvey = async (
    draft: Omit<MonthlySurveyResponse, 'monthKey' | 'submittedAt'>
  ) => {
    const response: MonthlySurveyResponse = {
      ...draft,
      monthKey: currentMonthKey,
      submittedAt: Date.now(),
    };
    const next = [
      response,
      ...monthlySurveys.filter((s) => s.monthKey !== currentMonthKey),
    ];
    setMonthlySurveys(next);
    await saveMonthlySurveys(next);
    if (settings.cloudSyncEnabled && anonUserId) {
      await syncMonthlySurveyToCloud(anonUserId, response);
    }
  };

  const loadDemoDataset = async () => {
    const demo = generateDemoEntries();
    setEntries(demo);
    await saveEntries(demo);
    await performSync(demo, anonUserId, settings.cloudSyncEnabled);
  };

  const clearAllEntries = async () => {
    setEntries([]);
    await saveEntries([]);
    await performSync([], anonUserId, settings.cloudSyncEnabled);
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
        dailySyncLog,
        lastSyncAt,
        globalStats,
        monthlyReport,
        currentMonthSurvey,
        upsertEntry,
        deleteEntry,
        addCustomHabit,
        removeCustomHabit,
        updateSettings,
        configureReminder,
        triggerTestReminder,
        runDailyDatabaseSync,
        submitMonthlySurvey,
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
