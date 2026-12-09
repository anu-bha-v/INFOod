import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { FONTS, RADII } from '../theme/tokens';

export function PrivacyPolicyScreen({ onBack }: { onBack: () => void }) {
  const { theme } = useTheme();

  const sections = [
    {
      title: '1. Only Basic Info',
      body: 'INFOod keeps only your email, name, chosen language, and your scanned food history. We never track calories or sell your data.',
    },
    {
      title: '2. Safe Password & OTP',
      body: 'Passwords are protected with bcrypt hashing and OTP codes expire in 5 minutes. Your login stays encrypted in device secure storage.',
    },
    {
      title: '3. Camera Privacy',
      body: 'Your camera is only used when you scan a barcode, food photo, or ingredient label.',
    },
    {
      title: '4. Delete Anytime',
      body: 'You can delete scanned items from History or delete your entire account from Profile anytime.',
    },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.background }} contentContainerStyle={styles.scroll}>
      <View style={styles.header}>
        <Pressable
          onPress={onBack}
          style={[styles.backBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </Pressable>
        <Text style={[styles.title, { color: theme.text }]}>Privacy Policy</Text>
      </View>

      {sections.map((s) => (
        <View
          key={s.title}
          style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <Text style={[styles.cardTitle, { color: theme.primary }]}>{s.title}</Text>
          <Text style={[styles.body, { color: theme.textSecondary }]}>{s.body}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 40, gap: 14, maxWidth: 640, width: '100%', alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontFamily: FONTS.heading },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 16, gap: 6 },
  cardTitle: { fontSize: 17, fontFamily: FONTS.heading },
  body: { fontSize: 16, lineHeight: 22, fontFamily: FONTS.body },
});
