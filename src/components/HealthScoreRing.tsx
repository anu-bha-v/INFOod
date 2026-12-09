import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/tokens';
import { SignalLevel } from '../types/models';

interface HealthScoreRingProps {
  score: number;
  signal: SignalLevel;
  size?: number;
}

export function HealthScoreRing({ score, signal, size = 96 }: HealthScoreRingProps) {
  const { theme } = useTheme();
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const ringColor =
    signal === 'good' ? theme.good : signal === 'okay' ? theme.careful : theme.avoid;
  const face = signal === 'good' ? '😊' : signal === 'okay' ? '😐' : '😟';

  return (
    <View
      style={[styles.wrap, { width: size, height: size }]}
      accessibilityLabel={`Food signal ${signal}, score ${clamped} out of 100`}
    >
      <Svg width={size} height={size} style={[styles.svg, { transform: [{ rotate: '-90deg' }] }]}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.border}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
      <View style={styles.center}>
        <Text style={styles.face}>{face}</Text>
        <Text style={[styles.scoreText, { color: theme.text }]}>{clamped}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    position: 'absolute',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  face: {
    fontSize: 28,
    lineHeight: 32,
  },
  scoreText: {
    fontSize: 14,
    fontFamily: FONTS.heading,
  },
});
