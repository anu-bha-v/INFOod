import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { getT } from '../i18n/translations';
import { ScanMode, useAppStore } from '../store/useAppStore';
import { useTheme } from '../theme/ThemeContext';
import { FONTS, RADII } from '../theme/tokens';

interface ModeToggleProps {
  mode: ScanMode;
  onChange: (mode: ScanMode) => void;
}

export function ModeToggle({ mode, onChange }: ModeToggleProps) {
  const { theme } = useTheme();
  const language = useAppStore((s) => s.language);
  const t = getT(language);
  const slideAnim = useRef(new Animated.Value(mode === 'normal' ? 0 : 1)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: mode === 'normal' ? 0 : 1,
      useNativeDriver: false,
      tension: 120,
      friction: 14,
    }).start();
  }, [mode, slideAnim]);

  const indicatorLeft = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['2%', '50%'],
  });

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.card, borderColor: theme.border },
      ]}
      accessibilityRole="tablist"
    >
      <Animated.View
        style={[
          styles.activePill,
          {
            left: indicatorLeft,
            backgroundColor: mode === 'normal' ? theme.good : theme.avoid,
          },
        ]}
      />
      <Pressable
        style={styles.tab}
        onPress={() => onChange('normal')}
        accessibilityRole="tab"
        accessibilityState={{ selected: mode === 'normal' }}
      >
        <Ionicons
          name="fast-food-outline"
          size={18}
          color={mode === 'normal' ? theme.white : theme.textSecondary}
        />
        <Text
          style={[
            styles.label,
            { color: mode === 'normal' ? theme.white : theme.textSecondary },
          ]}
        >
          {t.modeNormal}
        </Text>
      </Pressable>

      <Pressable
        style={styles.tab}
        onPress={() => onChange('health')}
        accessibilityRole="tab"
        accessibilityState={{ selected: mode === 'health' }}
      >
        <Ionicons
          name="heart"
          size={18}
          color={mode === 'health' ? theme.white : theme.textSecondary}
        />
        <Text
          style={[
            styles.label,
            { color: mode === 'health' ? theme.white : theme.textSecondary },
          ]}
        >
          {t.modeHealth}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    position: 'relative',
    borderRadius: RADII.pill,
    borderWidth: 1,
    padding: 4,
    height: 52,
    alignItems: 'center',
  },
  activePill: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    width: '48%',
    borderRadius: RADII.pill,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 44,
    zIndex: 1,
  },
  label: {
    fontSize: 16,
    fontFamily: FONTS.semiBold,
  },
});
