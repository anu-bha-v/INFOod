import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getT } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { useTheme } from '../theme/ThemeContext';
import { FONTS, RADII } from '../theme/tokens';

interface MedicalDisclaimerProps {
  text?: string;
}

export function MedicalDisclaimer({ text }: MedicalDisclaimerProps) {
  const { theme } = useTheme();
  const language = useAppStore((s) => s.language);
  const t = getT(language);

  return (
    <View
      style={[
        styles.box,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
        },
      ]}
    >
      <Ionicons name="information-circle-outline" size={20} color={theme.primary} />
      <Text style={[styles.text, { color: theme.textSecondary }]}>{text || t.disclaimer}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: 14,
  },
  text: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: FONTS.bodyMedium,
  },
});
