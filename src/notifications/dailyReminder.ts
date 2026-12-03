import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { Language } from '../types/journal';

const CHANNEL_ID = 'daily-checkin-reminder';

// Configure how notifications behave when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface ReminderScheduleResult {
  ok: boolean;
  reason?: 'web_unsupported' | 'permission_denied' | 'error';
}

export function parseTimeHHMM(timeStr: string): { hour: number; minute: number } {
  const [hRaw, mRaw] = timeStr.split(':');
  const hour = Math.max(0, Math.min(23, Number(hRaw) || 21));
  const minute = Math.max(0, Math.min(59, Number(mRaw) || 0));
  return { hour, minute };
}

export function formatTimeHHMM(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function shiftTimeMinutes(timeStr: string, deltaMinutes: number): string {
  const { hour, minute } = parseTimeHHMM(timeStr);
  const total = (hour * 60 + minute + deltaMinutes + 1440) % 1440;
  return formatTimeHHMM(Math.floor(total / 60), total % 60);
}

async function ensureChannel(): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Codzienne przypomnienia',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 200, 120, 200],
      lightColor: '#7C6CFF',
    });
  }
}

export async function requestReminderPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.status === 'granted') return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.status === 'granted';
}

export async function cancelDailyReminder(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

/**
 * Schedules a recurring daily notification at the user's chosen hour & minute.
 */
export async function scheduleDailyReminder(
  timeStr: string,
  language: Language
): Promise<ReminderScheduleResult> {
  if (Platform.OS === 'web') {
    return { ok: false, reason: 'web_unsupported' };
  }

  try {
    const granted = await requestReminderPermissions();
    if (!granted) {
      return { ok: false, reason: 'permission_denied' };
    }

    await Notifications.cancelAllScheduledNotificationsAsync();
    const { hour, minute } = parseTimeHHMM(timeStr);

    const content =
      language === 'pl'
        ? {
            title: 'Czas na 30-sekundowy puls ✨',
            body: 'Jak minął Twój dzień? Zapisz nastrój, sen i nawyki, aby utrzymać passę.',
          }
        : {
            title: 'Time for your 30-second pulse ✨',
            body: 'How was your day? Log your mood, sleep, and habits to keep your streak alive.',
          };

    await Notifications.scheduleNotificationAsync({
      content: {
        ...content,
        sound: true,
        ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, reason: 'error' };
  }
}

/**
 * Fires a one-shot test notification after 3 seconds so the user can verify it works.
 */
export async function sendTestReminder(language: Language): Promise<ReminderScheduleResult> {
  if (Platform.OS === 'web') {
    return { ok: false, reason: 'web_unsupported' };
  }
  try {
    const granted = await requestReminderPermissions();
    if (!granted) {
      return { ok: false, reason: 'permission_denied' };
    }

    const content =
      language === 'pl'
        ? {
            title: 'PulseJournal — Test przypomnienia 🔔',
            body: 'Tak będzie wyglądać Twoje codzienne przypomnienie o wpisie!',
          }
        : {
            title: 'PulseJournal — Test Reminder 🔔',
            body: 'This is how your daily check-in reminder will look!',
          };

    await Notifications.scheduleNotificationAsync({
      content: {
        ...content,
        sound: true,
        ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 3,
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, reason: 'error' };
  }
}
