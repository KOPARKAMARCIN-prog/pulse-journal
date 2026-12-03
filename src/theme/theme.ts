import { MoodLevel, ThemeMode } from '../types/journal';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceSoft: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  accent: string;
  positive: string;
  positiveSoft: string;
  negative: string;
  negativeSoft: string;
  warning: string;
  warningSoft: string;
  tabBar: string;
  overlay: string;
}

export const DARK_THEME: ThemeColors = {
  background: '#0B0F1A',
  surface: '#131A2A',
  surfaceElevated: '#1A2338',
  surfaceSoft: '#1E2942',
  border: '#24304D',
  text: '#F3F6FC',
  textSecondary: '#A8B5D1',
  textMuted: '#6D7C9E',
  primary: '#7C6CFF',
  primarySoft: 'rgba(124, 108, 255, 0.16)',
  accent: '#38BDF8',
  positive: '#22C58B',
  positiveSoft: 'rgba(34, 197, 139, 0.16)',
  negative: '#F96B6B',
  negativeSoft: 'rgba(249, 107, 107, 0.16)',
  warning: '#F5B546',
  warningSoft: 'rgba(245, 181, 70, 0.16)',
  tabBar: '#0F1524',
  overlay: 'rgba(5, 8, 15, 0.78)',
};

export const LIGHT_THEME: ThemeColors = {
  background: '#F5F7FC',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceSoft: '#EEF2FA',
  border: '#E1E7F5',
  text: '#101828',
  textSecondary: '#475467',
  textMuted: '#7E8BA3',
  primary: '#6355F5',
  primarySoft: 'rgba(99, 85, 245, 0.12)',
  accent: '#0284C7',
  positive: '#16A36F',
  positiveSoft: 'rgba(22, 163, 111, 0.13)',
  negative: '#E5484D',
  negativeSoft: 'rgba(229, 72, 77, 0.13)',
  warning: '#D97706',
  warningSoft: 'rgba(217, 119, 6, 0.14)',
  tabBar: '#FFFFFF',
  overlay: 'rgba(16, 24, 40, 0.55)',
};

export const getTheme = (mode: ThemeMode): ThemeColors =>
  mode === 'dark' ? DARK_THEME : LIGHT_THEME;

export const MOOD_META: Record<
  MoodLevel,
  { emoji: string; color: string; labelPl: string; labelEn: string }
> = {
  1: { emoji: '😣', color: '#F96B6B', labelPl: 'Trudny', labelEn: 'Rough' },
  2: { emoji: '😕', color: '#F59E42', labelPl: 'Słabszy', labelEn: 'Low' },
  3: { emoji: '😌', color: '#EAB308', labelPl: 'W normie', labelEn: 'Okay' },
  4: { emoji: '🙂', color: '#38BDF8', labelPl: 'Dobry', labelEn: 'Good' },
  5: { emoji: '🤩', color: '#22C58B', labelPl: 'Świetny', labelEn: 'Great' },
};

export const ENERGY_META: Record<
  MoodLevel,
  { emoji: string; labelPl: string; labelEn: string }
> = {
  1: { emoji: '🪫', labelPl: 'Wyczerpany', labelEn: 'Drained' },
  2: { emoji: '😴', labelPl: 'Niska', labelEn: 'Low' },
  3: { emoji: '⚡', labelPl: 'Średnia', labelEn: 'Steady' },
  4: { emoji: '🔥', labelPl: 'Wysoka', labelEn: 'High' },
  5: { emoji: '🚀', labelPl: 'Maksymalna', labelEn: 'Peak' },
};
