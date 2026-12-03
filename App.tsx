import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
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
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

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

  const tabs: Array<{
    key: TabKey;
    icon: IoniconName;
    activeIcon: IoniconName;
    label: string;
  }> = [
    { key: 'today', icon: 'pulse-outline', activeIcon: 'pulse', label: t.tabs.today },
    {
      key: 'insights',
      icon: 'stats-chart-outline',
      activeIcon: 'stats-chart',
      label: t.tabs.insights,
    },
    {
      key: 'history',
      icon: 'calendar-outline',
      activeIcon: 'calendar',
      label: t.tabs.history,
    },
    {
      key: 'settings',
      icon: 'settings-outline',
      activeIcon: 'settings',
      label: t.tabs.settings,
    },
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

      {/* Floating Quick Check-in Button on Insights & History */}
      {activeTab !== 'today' && activeTab !== 'settings' && (
        <Pressable
          onPress={() => openCheckIn()}
          style={({ pressed }) => [
            styles.fabWrap,
            pressed && { transform: [{ scale: 0.94 }], opacity: 0.9 },
          ]}
        >
          <LinearGradient
            colors={['#7C6CFF', '#4F46E5']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fab}
          >
            <Ionicons name="add" size={28} color="#FFFFFF" />
          </LinearGradient>
        </Pressable>
      )}

      {/* Sleek Bottom Tab Bar */}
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
                <View
                  style={[
                    styles.tabIconPill,
                    active && { backgroundColor: theme.primarySoft },
                  ]}
                >
                  <Ionicons
                    name={active ? tab.activeIcon : tab.icon}
                    size={21}
                    color={active ? theme.primary : theme.textMuted}
                  />
                </View>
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
  fabWrap: {
    position: 'absolute',
    right: 20,
    bottom: 88,
    borderRadius: 28,
    ...Platform.select({
      ios: {
        shadowColor: '#7C6CFF',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.42,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBarWrap: {
    borderTopWidth: 1,
  },
  tabBar: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  tabIconPill: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 14,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 3,
    letterSpacing: 0.2,
  },
});
