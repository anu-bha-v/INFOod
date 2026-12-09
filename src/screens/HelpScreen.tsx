import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getT } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { useTheme } from '../theme/ThemeContext';
import { FONTS, RADII } from '../theme/tokens';

export function HelpScreen() {
  const { theme } = useTheme();
  const language = useAppStore((s) => s.language);
  const navigate = useAppStore((s) => s.navigate);
  const t = getT(language);

  const tips = [
    {
      icon: '📸',
      title: 'How to check a food or dish',
      body: 'Tap the Scanner tab at the bottom to scan a barcode or type any food or dish name.',
    },
    {
      icon: '😊 😐 😟',
      title: 'What the colors mean',
      body: 'Green 😊 means good simple food. Yellow 😐 means eat once in a while. Red 😟 means high sugar, salt, or palm oil.',
    },
    {
      icon: '🔊',
      title: 'Listen in your language',
      body: 'Tap the Listen button on any result or ingredient to hear it spoken aloud. Change voice speed anytime in Settings.',
    },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={styles.scroll}
    >
      <View style={styles.header}>
        <Pressable
          onPress={() => navigate('Profile')}
          style={[styles.backBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </Pressable>
        <Text style={[styles.title, { color: theme.text }]}>{t.helpTitle}</Text>
      </View>

      {tips.map((tip) => (
        <View key={tip.title} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={styles.emoji}>{tip.icon}</Text>
          <Text style={[styles.cardTitle, { color: theme.text }]}>{tip.title}</Text>
          <Text style={[styles.body, { color: theme.textSecondary }]}>{tip.body}</Text>
        </View>
      ))}

      <Pressable
        onPress={() => navigate('Privacy')}
        style={[styles.privacyBtn, { backgroundColor: theme.primarySoft, borderColor: theme.primary }]}
      >
        <Ionicons name="shield-checkmark-outline" size={22} color={theme.primary} />
        <Text style={{ flex: 1, fontSize: 17, fontFamily: FONTS.semiBold, color: theme.primary }}>
          Privacy Policy
        </Text>
        <Ionicons name="chevron-forward" size={20} color={theme.primary} />
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 40, gap: 14, maxWidth: 640, width: '100%', alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontFamily: FONTS.heading },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 18, gap: 6 },
  emoji: { fontSize: 28 },
  cardTitle: { fontSize: 18, fontFamily: FONTS.heading },
  body: { fontSize: 16, lineHeight: 22, fontFamily: FONTS.body },
  privacyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 16,
  },
});
