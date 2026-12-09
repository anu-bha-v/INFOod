import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { FONTS, RADII } from '../theme/tokens';
import { ProcessStep } from '../types/models';

interface ProcessTimelineProps {
  totalTime: string;
  steps: ProcessStep[];
}

export function ProcessTimeline({ totalTime, steps }: ProcessTimelineProps) {
  const { theme } = useTheme();
  const anims = useRef<Animated.Value[]>([]).current;

  while (anims.length < steps.length) {
    anims.push(new Animated.Value(0));
  }

  useEffect(() => {
    anims.forEach((a) => a.setValue(0));
    Animated.stagger(
      110,
      steps.map((_, idx) =>
        Animated.spring(anims[idx], {
          toValue: 1,
          tension: 90,
          friction: 12,
          useNativeDriver: true,
        })
      )
    ).start();
  }, [steps, anims]);

  return (
    <View style={styles.container}>
      <View style={[styles.totalBanner, { backgroundColor: theme.primarySoft, borderColor: theme.primary }]}>
        <Ionicons name="time-outline" size={20} color={theme.primary} />
        <Text style={[styles.totalText, { color: theme.text }]}>
          {totalTime}
        </Text>
      </View>

      <View style={styles.timeline}>
        {steps.map((step, index) => {
          const anim = anims[index];
          const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] });
          const isLast = index === steps.length - 1;

          return (
            <Animated.View
              key={`${step.stepNumber}-${step.title}`}
              style={[styles.stepRow, { opacity: anim, transform: [{ translateY }] }]}
            >
              <View style={styles.railCol}>
                <View style={[styles.dot, { backgroundColor: theme.primary }]}>
                  <Text style={styles.dotNum}>{step.stepNumber}</Text>
                </View>
                {!isLast && <View style={[styles.line, { backgroundColor: theme.border }]} />}
              </View>

              <View style={[styles.stepCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={styles.stepHeader}>
                  <Text style={[styles.stepTitle, { color: theme.text }]}>{step.title}</Text>
                  <View style={[styles.durationPill, { backgroundColor: theme.accentSoft }]}>
                    <Text style={[styles.durationText, { color: theme.text }]}>{step.duration}</Text>
                  </View>
                </View>
                <Text style={[styles.stepDesc, { color: theme.textSecondary }]}>{step.description}</Text>
              </View>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 14 },
  totalBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  totalText: { fontSize: 16, fontFamily: FONTS.semiBold },
  timeline: { gap: 4 },
  stepRow: { flexDirection: 'row', alignItems: 'stretch', gap: 12 },
  railCol: { width: 32, alignItems: 'center' },
  dot: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  dotNum: { color: '#FFFFFF', fontSize: 14, fontFamily: FONTS.heading },
  line: { width: 2, flex: 1, marginVertical: 4 },
  stepCard: {
    flex: 1,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
    gap: 6,
  },
  stepHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  stepTitle: { flex: 1, fontSize: 16, fontFamily: FONTS.semiBold },
  durationPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADII.pill },
  durationText: { fontSize: 12, fontFamily: FONTS.bodySemiBold },
  stepDesc: { fontSize: 15, lineHeight: 21, fontFamily: FONTS.body },
});
