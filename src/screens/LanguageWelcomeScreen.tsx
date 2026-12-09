import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BrandLogo } from '../components/BrandLogo';
import { getT } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { useTheme } from '../theme/ThemeContext';
import { FONTS, RADII } from '../theme/tokens';

interface LanguageWelcomeScreenProps {
  onCreateAccount: () => void;
  onLogin: () => void;
  onPrivacy: () => void;
}

export function LanguageWelcomeScreen({
  onCreateAccount,
  onLogin,
  onPrivacy,
}: LanguageWelcomeScreenProps) {
  const { theme } = useTheme();
  const language = useAppStore((s) => s.language);
  const t = getT(language);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.hero}>
        <BrandLogo size={74} showWordmark showTagline taglineText={t.tagline} />
      </View>

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Pressable
          onPress={onCreateAccount}
          style={({ pressed }) => [
            styles.primaryBtn,
            { backgroundColor: theme.primary, opacity: pressed ? 0.9 : 1 },
          ]}
          accessibilityRole="button"
        >
          <Text style={styles.primaryBtnText}>{t.createAccount}</Text>
        </Pressable>

        <Pressable
          onPress={onLogin}
          style={({ pressed }) => [
            styles.secondaryBtn,
            {
              backgroundColor: theme.background,
              borderColor: theme.primary,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
          accessibilityRole="button"
        >
          <Text style={[styles.secondaryBtnText, { color: theme.primary }]}>{t.logIn}</Text>
        </Pressable>
      </View>

      <Pressable onPress={onPrivacy} style={styles.privacyBtn}>
        <Text style={[styles.privacyText, { color: theme.textSecondary }]}>Privacy Policy</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 32,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  hero: { alignItems: 'center' },
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 22,
    gap: 14,
  },
  primaryBtn: {
    height: 58,
    borderRadius: RADII.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 19, fontFamily: FONTS.heading },
  secondaryBtn: {
    height: 58,
    borderRadius: RADII.lg,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { fontSize: 19, fontFamily: FONTS.heading },
  privacyBtn: { alignItems: 'center', paddingVertical: 8 },
  privacyText: { fontSize: 15, fontFamily: FONTS.bodyMedium },
});
