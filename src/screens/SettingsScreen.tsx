import React, { useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useJournal } from '../context/JournalContext';
import { shiftTimeMinutes } from '../notifications/dailyReminder';

const CUSTOM_EMOJIS = ['✨', '🧊', '🎸', '🐕', '🌿', '🧠', '🍵', '🏃'];
const TIME_PRESETS = ['19:30', '20:30', '21:00', '21:30', '22:00'];

export const SettingsScreen: React.FC = () => {
  const {
    habits,
    settings,
    theme,
    t,
    updateSettings,
    configureReminder,
    triggerTestReminder,
    runDailyDatabaseSync,
    dailySyncLog,
    addCustomHabit,
    removeCustomHabit,
    loadDemoDataset,
    clearAllEntries,
    getExportJson,
  } = useJournal();

  const [newHabitName, setNewHabitName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('✨');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const customHabits = habits.filter((h) => h.isCustom);

  const flashStatus = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleReminderChange = async (enabled: boolean, nextTime?: string) => {
    const timeToUse = nextTime ?? settings.reminderTime;
    const res = await configureReminder(enabled, timeToUse);
    if (!enabled) {
      flashStatus(t.settings.reminderDisabled);
      return;
    }
    if (res.ok) {
      flashStatus(`${t.settings.reminderScheduled} ${timeToUse}`);
    } else if (res.reason === 'web_unsupported') {
      flashStatus(t.settings.reminderWebNote);
    } else if (res.reason === 'permission_denied') {
      flashStatus(t.settings.reminderPermDenied);
    }
  };

  const handleTestReminder = async () => {
    const res = await triggerTestReminder();
    if (res.ok) {
      flashStatus(t.settings.reminderTestSent);
    } else if (res.reason === 'web_unsupported') {
      flashStatus(t.settings.reminderWebNote);
    } else if (res.reason === 'permission_denied') {
      flashStatus(t.settings.reminderPermDenied);
    }
  };

  const handleAddHabit = async () => {
    if (!newHabitName.trim()) return;
    await addCustomHabit(newHabitName, selectedEmoji, 'mind');
    setNewHabitName('');
  };

  const handleExport = async () => {
    const payload = getExportJson();
    if (Platform.OS === 'web') {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(payload).catch(() => {});
      }
      flashStatus(t.settings.exportCopied);
      return;
    }
    try {
      await Share.share({
        message: payload,
        title: 'PulseJournal Backup JSON',
      });
    } catch {
      flashStatus(t.settings.exportCopied);
    }
  };

  const handleClear = () => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(t.settings.clearConfirmMsg)) {
        clearAllEntries().then(() => flashStatus(t.settings.cleared));
      }
      return;
    }
    Alert.alert(t.settings.clearConfirmTitle, t.settings.clearConfirmMsg, [
      { text: t.history.cancel, style: 'cancel' },
      {
        text: t.history.delete,
        style: 'destructive',
        onPress: async () => {
          await clearAllEntries();
          flashStatus(t.settings.cleared);
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.screenTitle, { color: theme.text }]}>{t.settings.title}</Text>

      {statusMsg && (
        <View style={[styles.toast, { backgroundColor: theme.positiveSoft }]}>
          <Text style={{ color: theme.positive, fontWeight: '700' }}>✓ {statusMsg}</Text>
        </View>
      )}

      {/* Daily Reminders */}
      <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
        {t.settings.remindersSection}
      </Text>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View
          style={[
            styles.row,
            settings.reminderEnabled && {
              borderBottomColor: theme.border,
              borderBottomWidth: 1,
            },
          ]}
        >
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={[styles.rowTitle, { color: theme.text }]}>
              🔔 {t.settings.reminderToggle}
            </Text>
            <Text style={[styles.rowSub, { color: theme.textMuted }]}>
              {t.settings.reminderDesc}
            </Text>
          </View>
          <Switch
            value={settings.reminderEnabled}
            onValueChange={(v) => handleReminderChange(v)}
            trackColor={{ false: theme.border, true: theme.primary }}
          />
        </View>

        {settings.reminderEnabled && (
          <View style={styles.reminderBody}>
            <Text style={[styles.timeSectionLabel, { color: theme.textSecondary }]}>
              {t.settings.reminderTimeLabel}
            </Text>

            <View style={styles.timeStepperRow}>
              <Pressable
                onPress={() =>
                  handleReminderChange(true, shiftTimeMinutes(settings.reminderTime, -15))
                }
                style={[styles.stepBtn, { backgroundColor: theme.surfaceSoft }]}
              >
                <Text style={[styles.stepBtnText, { color: theme.text }]}>−15 min</Text>
              </Pressable>

              <View style={[styles.timeDisplay, { backgroundColor: theme.primarySoft }]}>
                <Text style={[styles.timeValue, { color: theme.primary }]}>
                  {settings.reminderTime}
                </Text>
              </View>

              <Pressable
                onPress={() =>
                  handleReminderChange(true, shiftTimeMinutes(settings.reminderTime, 15))
                }
                style={[styles.stepBtn, { backgroundColor: theme.surfaceSoft }]}
              >
                <Text style={[styles.stepBtnText, { color: theme.text }]}>+15 min</Text>
              </Pressable>
            </View>

            <View style={styles.presetRow}>
              {TIME_PRESETS.map((preset) => {
                const active = settings.reminderTime === preset;
                return (
                  <Pressable
                    key={preset}
                    onPress={() => handleReminderChange(true, preset)}
                    style={[
                      styles.presetChip,
                      {
                        backgroundColor: active ? theme.primary : theme.surfaceSoft,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '700',
                        color: active ? '#FFFFFF' : theme.textSecondary,
                      }}
                    >
                      {preset}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={handleTestReminder}
              style={[styles.testBtn, { borderColor: theme.border, backgroundColor: theme.surfaceSoft }]}
            >
              <Text style={{ color: theme.accent, fontWeight: '700', fontSize: 13 }}>
                🧪 {t.settings.reminderTestBtn}
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Appearance & Language */}
      <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
        {t.settings.appearance}
      </Text>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[styles.row, { borderBottomColor: theme.border, borderBottomWidth: 1 }]}>
          <Text style={[styles.rowTitle, { color: theme.text }]}>{t.settings.darkMode}</Text>
          <Switch
            value={settings.themeMode === 'dark'}
            onValueChange={(v) => updateSettings({ themeMode: v ? 'dark' : 'light' })}
            trackColor={{ false: theme.border, true: theme.primary }}
          />
        </View>
        <View style={styles.row}>
          <Text style={[styles.rowTitle, { color: theme.text }]}>{t.settings.language}</Text>
          <View style={styles.langToggle}>
            {(['pl', 'en'] as const).map((lang) => {
              const active = settings.language === lang;
              return (
                <Pressable
                  key={lang}
                  onPress={() => updateSettings({ language: lang })}
                  style={[
                    styles.langBtn,
                    {
                      backgroundColor: active ? theme.primary : theme.surfaceSoft,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? '#FFFFFF' : theme.textSecondary,
                      fontWeight: '700',
                      fontSize: 12,
                    }}
                  >
                    {lang.toUpperCase()}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      {/* Custom Habits */}
      <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
        {t.settings.habitsSection}
      </Text>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.emojiRow}>
          {CUSTOM_EMOJIS.map((em) => (
            <Pressable
              key={em}
              onPress={() => setSelectedEmoji(em)}
              style={[
                styles.emojiBtn,
                {
                  backgroundColor:
                    selectedEmoji === em ? theme.primarySoft : theme.surfaceSoft,
                  borderColor: selectedEmoji === em ? theme.primary : 'transparent',
                },
              ]}
            >
              <Text style={{ fontSize: 16 }}>{em}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.addRow}>
          <TextInput
            value={newHabitName}
            onChangeText={setNewHabitName}
            placeholder={t.settings.addHabitPlaceholder}
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: theme.surfaceSoft,
                color: theme.text,
              },
            ]}
          />
          <Pressable
            onPress={handleAddHabit}
            style={[styles.addBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>
              {t.settings.addHabitBtn}
            </Text>
          </Pressable>
        </View>

        {customHabits.length > 0 && (
          <View style={styles.customList}>
            {customHabits.map((h) => (
              <View
                key={h.id}
                style={[styles.customChip, { backgroundColor: theme.surfaceSoft }]}
              >
                <Text style={{ color: theme.text, fontSize: 13, fontWeight: '600' }}>
                  {h.emoji} {h.labelPl}
                </Text>
                <Pressable onPress={() => removeCustomHabit(h.id)}>
                  <Text style={{ color: theme.negative, fontWeight: '800', marginLeft: 6 }}>
                    ✕
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Data & Privacy */}
      <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
        {t.settings.dataSection}
      </Text>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[styles.row, { borderBottomColor: theme.border, borderBottomWidth: 1 }]}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={[styles.rowTitle, { color: theme.text }]}>
              ☁️ {settings.language === 'pl' ? 'Codzienna synchronizacja z bazą' : 'Daily database sync'}
            </Text>
            <Text style={[styles.rowSub, { color: theme.textMuted }]}>
              {settings.language === 'pl'
                ? `Zapisano ${dailySyncLog.length} dni (w tym pominięte) dla raportów i statystyk globalnych`
                : `Recorded ${dailySyncLog.length} days (including missed) for monthly & global stats`}
            </Text>
          </View>
          <Switch
            value={settings.cloudSyncEnabled}
            onValueChange={(v) => updateSettings({ cloudSyncEnabled: v })}
            trackColor={{ false: theme.border, true: theme.primary }}
          />
        </View>
        <Pressable
          onPress={async () => {
            const res = await runDailyDatabaseSync();
            flashStatus(
              settings.language === 'pl'
                ? `Zsynchronizowano ${res.syncedCount} rekordów dziennych (${res.mode === 'cloud' ? 'Chmura' : 'Lokalnie'})`
                : `Synced ${res.syncedCount} daily records (${res.mode === 'cloud' ? 'Cloud' : 'Local'})`
            );
          }}
          style={[styles.actionRow, { borderBottomColor: theme.border, borderBottomWidth: 1 }]}
        >
          <Text style={[styles.actionRowText, { color: theme.primary }]}>
            🔄 {settings.language === 'pl' ? 'Zsynchronizuj wyniki teraz' : 'Sync daily results now'}
          </Text>
        </Pressable>
        <Pressable
          onPress={handleExport}
          style={[styles.actionRow, { borderBottomColor: theme.border, borderBottomWidth: 1 }]}
        >
          <Text style={[styles.actionRowText, { color: theme.accent }]}>
            📤 {t.settings.exportJson}
          </Text>
        </Pressable>
        <Pressable
          onPress={async () => {
            await loadDemoDataset();
            flashStatus(t.settings.demoLoaded);
          }}
          style={[styles.actionRow, { borderBottomColor: theme.border, borderBottomWidth: 1 }]}
        >
          <Text style={[styles.actionRowText, { color: theme.text }]}>
            🧪 {t.settings.loadDemoData}
          </Text>
        </Pressable>
        <Pressable onPress={handleClear} style={styles.actionRow}>
          <Text style={[styles.actionRowText, { color: theme.negative }]}>
            🗑️ {t.settings.clearAllData}
          </Text>
        </Pressable>
      </View>

      {/* Lifetime License Card */}
      <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
        {t.settings.licenseSection}
      </Text>
      <LinearGradient
        colors={
          settings.themeMode === 'dark'
            ? ['#12382B', '#14263B']
            : ['#DCFCE7', '#E0F2FE']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.licenseCard,
          { borderColor: `${theme.positive}66` },
        ]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <Ionicons name="shield-checkmark" size={18} color={theme.positive} />
          <Text style={[styles.licenseTitle, { color: theme.positive, marginBottom: 0 }]}>
            {t.settings.licenseTitle}
          </Text>
        </View>
        <Text style={[styles.licenseDesc, { color: theme.textSecondary }]}>
          {t.settings.licenseDesc}
        </Text>
      </LinearGradient>

      <Text style={[styles.footerNote, { color: theme.textMuted }]}>
        🔒 {t.settings.privacyFooter}
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  screenTitle: { fontSize: 26, fontWeight: '800', marginBottom: 14 },
  toast: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 10,
    marginBottom: 8,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowTitle: { fontSize: 15, fontWeight: '600' },
  rowSub: { fontSize: 12, marginTop: 2 },
  reminderBody: {
    padding: 16,
  },
  timeSectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 10,
  },
  timeStepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  stepBtn: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
  },
  stepBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  timeDisplay: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
  },
  timeValue: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 1,
  },
  presetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 12,
  },
  presetChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 7,
    borderRadius: 10,
  },
  testBtn: {
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  langToggle: {
    flexDirection: 'row',
    gap: 6,
  },
  langBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  actionRow: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  actionRowText: {
    fontSize: 14,
    fontWeight: '700',
  },
  emojiRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: 14,
    paddingTop: 14,
  },
  emojiBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addRow: {
    flexDirection: 'row',
    gap: 8,
    padding: 14,
  },
  input: {
    flex: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  addBtn: {
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  customChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
  },
  licenseCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 10,
  },
  licenseTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 4,
  },
  licenseDesc: {
    fontSize: 13,
    lineHeight: 19,
  },
  footerNote: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 12,
    paddingHorizontal: 10,
  },
});
