import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getT } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { useAuthStore } from '../store/useAuthStore';
import { useTheme } from '../theme/ThemeContext';
import { FONTS, RADII } from '../theme/tokens';

export function ProfileScreen() {
  const { theme } = useTheme();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const deleteAccount = useAuthStore((s) => s.deleteAccount);

  const language = useAppStore((s) => s.language);
  const navigate = useAppStore((s) => s.navigate);
  const t = getT(language);

  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!user) return null;

  function promptDelete() {
    if (Platform.OS === 'web') {
      setConfirmDelete(true);
      return;
    }
    Alert.alert(t.deleteAccount, 'Are you sure you want to delete your account?', [
      { text: 'Cancel', style: 'cancel' },
      { text: t.deleteAccount, style: 'destructive', onPress: () => void deleteAccount() },
    ]);
  }

  const rows: Array<{
    key: string;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    onPress: () => void;
    showChevron?: boolean;
  }> = [
    {
      key: 'history',
      label: t.navHistory,
      icon: 'time-outline',
      color: theme.primary,
      onPress: () => navigate('History'),
      showChevron: true,
    },
    {
      key: 'settings',
      label: t.settingsTitle,
      icon: 'settings-outline',
      color: theme.primary,
      onPress: () => navigate('Settings'),
      showChevron: true,
    },
    {
      key: 'health',
      label: t.healthConditionsLabel,
      icon: 'heart-outline',
      color: theme.good,
      onPress: () => navigate('Health'),
      showChevron: true,
    },
    {
      key: 'help',
      label: t.helpTitle,
      icon: 'help-circle-outline',
      color: theme.primary,
      onPress: () => navigate('Help'),
      showChevron: true,
    },
    {
      key: 'logout',
      label: t.logout,
      icon: 'log-out-outline',
      color: theme.text,
      onPress: () => void logout(),
    },
    {
      key: 'delete',
      label: t.deleteAccount,
      icon: 'trash-outline',
      color: theme.avoid,
      onPress: promptDelete,
    },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={styles.scroll}
    >
      {/* Name and email at the top */}
      <View style={[styles.headerCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
          <Text style={styles.avatarText}>{(user.name || 'U').charAt(0).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.name, { color: theme.text }]}>{user.name}</Text>
          <Text style={[styles.email, { color: theme.textSecondary }]}>{user.email}</Text>
        </View>
      </View>

      {/* Simple list of big rows with icons */}
      <View style={styles.list}>
        {rows.map((r) => (
          <Pressable
            key={r.key}
            onPress={r.onPress}
            style={({ pressed }) => [
              styles.bigRow,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel={r.label}
          >
            <View style={[styles.iconBox, { backgroundColor: theme.background }]}>
              <Ionicons name={r.icon} size={24} color={r.color} />
            </View>
            <Text style={[styles.rowLabel, { color: r.color === theme.avoid ? theme.avoid : theme.text }]}>
              {r.label}
            </Text>
            {r.showChevron ? (
              <Ionicons name="chevron-forward" size={22} color={theme.textSecondary} />
            ) : null}
          </Pressable>
        ))}
      </View>

      {confirmDelete && (
        <View style={[styles.confirmBox, { backgroundColor: theme.avoidSoft, borderColor: theme.avoid }]}>
          <Text style={{ color: theme.text, fontSize: 16, fontFamily: FONTS.semiBold }}>
            Delete your account and scan history?
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable
              onPress={() => setConfirmDelete(false)}
              style={[styles.confirmBtn, { backgroundColor: theme.white, borderColor: theme.border }]}
            >
              <Text style={{ color: theme.text, fontSize: 16, fontFamily: FONTS.semiBold }}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={() => void deleteAccount()}
              style={[styles.confirmBtn, { backgroundColor: theme.avoid, borderColor: theme.avoid }]}
            >
              <Text style={{ color: theme.white, fontSize: 16, fontFamily: FONTS.heading }}>Delete</Text>
            </Pressable>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 40, gap: 18, maxWidth: 640, width: '100%', alignSelf: 'center' },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 18,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 24, fontFamily: FONTS.heading },
  name: { fontSize: 22, fontFamily: FONTS.heading },
  email: { fontSize: 15, fontFamily: FONTS.body },
  list: { gap: 10 },
  bigRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 16,
    minHeight: 64,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: { flex: 1, fontSize: 18, fontFamily: FONTS.semiBold },
  confirmBox: { borderWidth: 1.5, borderRadius: RADII.lg, padding: 16, gap: 12 },
  confirmBtn: { flex: 1, paddingVertical: 12, borderRadius: RADII.md, borderWidth: 1, alignItems: 'center' },
});
