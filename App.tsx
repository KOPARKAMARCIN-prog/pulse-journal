import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { MonthlyReviewModal } from './src/components/MonthlyReviewModal';
import { QuickCheckInModal } from './src/components/QuickCheckInModal';
import { JournalProvider, useJournal } from './src/context/JournalContext';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { InsightsScreen } from './src/screens/InsightsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { TodayScreen } from './src/screens/TodayScreen';
import { JournalEntry } from './src/types/journal';

type TabKey = 'today' | 'insights' | 'history' | 'settings';

const AppShell: React.FC = () => {
  const { isLoading, settings, theme, t } = useJournal();
  const [activeTab, setActiveTab] = useState<TabKey>('today');
  const [checkInVisible, setCheckInVisible] = useState(false);
  const [monthlyVisible, setMonthlyVisible] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [targetDate, setTargetDate] = useState<string | undefined>(undefined);

  const openCheckIn = (entry?: JournalEntry, date?: string) => {
    setEditingEntry(entry ?? null);
    setTargetDate(date);
    setCheckInVisible(true);
  };

  if (isLoading) {
    return (
      <View style={[styles.loader, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  const tabs: Array<{ key: TabKey; icon: string; label: string }> = [
    { key: 'today', icon: '⚡', label: t.tabs.today },
    { key: 'insights', icon: '📊', label: t.tabs.insights },
    { key: 'history', icon: '🗓️', label: t.tabs.history },
    { key: 'settings', icon: '⚙️', label: t.tabs.settings },
  ];

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
      edges={['top', 'left', 'right']}
    >
      <StatusBar style={settings.themeMode === 'dark' ? 'light' : 'dark'} />

      {/* Main Content */}
      <View style={styles.main}>
        {activeTab === 'today' && (
          <TodayScreen
            onOpenCheckIn={(e) => openCheckIn(e)}
            onGoToInsights={() => setActiveTab('insights')}
            onGoToSettings={() => setActiveTab('settings')}
            onOpenMonthlyReview={() => setMonthlyVisible(true)}
          />
        )}
        {activeTab === 'insights' && (
          <InsightsScreen onOpenMonthlyReview={() => setMonthlyVisible(true)} />
        )}
        {activeTab === 'history' && (
          <HistoryScreen onOpenCheckIn={(e, d) => openCheckIn(e, d)} />
        )}
        {activeTab === 'settings' && <SettingsScreen />}
      </View>

      {/* Floating Quick Check-in Button on non-today tabs */}
      {activeTab !== 'today' && activeTab !== 'settings' && (
        <Pressable
          onPress={() => openCheckIn()}
          style={[styles.fab, { backgroundColor: theme.primary }]}
        >
          <Text style={styles.fabText}>＋</Text>
        </Pressable>
      )}

      {/* Bottom Tab Bar */}
      <SafeAreaView
        edges={['bottom']}
        style={[
          styles.tabBarWrap,
          { backgroundColor: theme.tabBar, borderTopColor: theme.border },
        ]}
      >
        <View style={styles.tabBar}>
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                style={styles.tabItem}
              >
                <Text style={[styles.tabIcon, { opacity: active ? 1 : 0.55 }]}>
                  {tab.icon}
                </Text>
                <Text
                  style={[
                    styles.tabLabel,
                    { color: active ? theme.primary : theme.textMuted },
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>

      {/* Modals */}
      <QuickCheckInModal
        visible={checkInVisible}
        editingEntry={editingEntry}
        targetDate={targetDate}
        onClose={() => setCheckInVisible(false)}
      />
      <MonthlyReviewModal
        visible={monthlyVisible}
        onClose={() => setMonthlyVisible(false)}
      />
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <JournalProvider>
        <AppShell />
      </JournalProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
  },
  main: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 84,
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fabText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '600',
    lineHeight: 30,
  },
  tabBarWrap: {
    borderTopWidth: 1,
  },
  tabBar: {
    flexDirection: 'row',
    paddingVertical: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  tabIcon: {
    fontSize: 20,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 3,
  },
});
