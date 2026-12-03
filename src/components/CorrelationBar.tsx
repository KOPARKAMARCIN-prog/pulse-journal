import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useJournal } from '../context/JournalContext';
import { ConfidenceLevel } from '../types/journal';

interface CorrelationBarProps {
  emoji: string;
  label: string;
  delta: number;
  sampleCount: number;
  confidence: ConfidenceLevel;
  subtitle?: string;
}

export const CorrelationBar: React.FC<CorrelationBarProps> = ({
  emoji,
  label,
  delta,
  sampleCount,
  confidence,
  subtitle,
}) => {
  const { theme, t } = useJournal();
  const isPositive = delta >= 0;
  const barColor = isPositive ? theme.positive : theme.negative;
  const softBg = isPositive ? theme.positiveSoft : theme.negativeSoft;

  // Scale delta (typically -2.5 to +2.5) to percentage width
  const widthPct = Math.min(100, Math.max(12, (Math.abs(delta) / 2.2) * 100));

  const confidenceLabel =
    confidence === 'high'
      ? t.insights.confidenceHigh
      : confidence === 'medium'
      ? t.insights.confidenceMedium
      : t.insights.confidenceLow;

  return (
    <View style={[styles.row, { borderBottomColor: theme.border }]}>
      <View style={styles.topLine}>
        <View style={styles.nameWrap}>
          <Text style={styles.emoji}>{emoji}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: theme.text }]} numberOfLines={1}>
              {label}
            </Text>
            <Text style={[styles.meta, { color: theme.textMuted }]}>
              {subtitle ?? `${sampleCount} ${t.insights.daysLabel} • ${confidenceLabel}`}
            </Text>
          </View>
        </View>
        <View style={[styles.deltaBadge, { backgroundColor: softBg }]}>
          <Text style={[styles.deltaText, { color: barColor }]}>
            {isPositive ? `+${delta.toFixed(2)}` : delta.toFixed(2)}
          </Text>
        </View>
      </View>

      <View style={[styles.barTrack, { backgroundColor: theme.surfaceSoft }]}>
        <View
          style={[
            styles.barFill,
            {
              width: `${widthPct}%`,
              backgroundColor: barColor,
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  topLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 10,
  },
  nameWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  emoji: {
    fontSize: 22,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
  meta: {
    fontSize: 11,
    marginTop: 2,
  },
  deltaBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  deltaText: {
    fontSize: 13,
    fontWeight: '800',
  },
  barTrack: {
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
});
