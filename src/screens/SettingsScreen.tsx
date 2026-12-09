import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getT, LANGUAGE_LIST } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { useAuthStore } from '../store/useAuthStore';
import { useTheme } from '../theme/ThemeContext';
import { FONTS, RADII } from '../theme/tokens';
import { SupportedLanguage, VoiceSpeed } from '../types/models';

export function SettingsScreen() {
  const { theme } = useTheme();
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const changePassword = useAuthStore((s) => s.changePassword);

  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const voiceSpeed = useAppStore((s) => s.voiceSpeed);
  const setVoiceSpeed = useAppStore((s) => s.setVoiceSpeed);
  const navigate = useAppStore((s) => s.navigate);
  const t = getT(language);

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [ageText, setAgeText] = useState(user?.age ? String(user.age) : '');
  const [allergiesText, setAllergiesText] = useState((user?.allergies ?? []).join(', '));
  const [savingInfo, setSavingInfo] = useState(false);
  const [infoStatus, setInfoStatus] = useState<string | null>(null);
  const [infoError, setInfoError] = useState<string | null>(null);

  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [passMsg, setPassMsg] = useState<string | null>(null);
  const [passError, setPassError] = useState<string | null>(null);

  const [langModalOpen, setLangModalOpen] = useState(false);

  if (!user) return null;

  const currentLangItem = LANGUAGE_LIST.find((l) => l.code === language) ?? LANGUAGE_LIST[0];

  async function handleSaveInfo() {
    if (!name.trim()) {
      setInfoError('Name is required.');
      return;
    }
    setSavingInfo(true);
    setInfoError(null);
    setInfoStatus(null);
    const parsedAge = Number(ageText);
    const allergies = allergiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim() || null,
        age: ageText.trim() && Number.isFinite(parsedAge) && parsedAge >= 1 && parsedAge <= 120
          ? Math.round(parsedAge)
          : null,
        allergies,
      });
      setInfoStatus(t.savedNotice);
      setTimeout(() => setInfoStatus(null), 2500);
    } catch (err) {
      setInfoError(err instanceof Error ? err.message : 'Unable to save.');
    } finally {
      setSavingInfo(false);
    }
  }

  async function handleChangePassword() {
    if (!curPass || newPass.length < 8) {
      setPassError('Enter current password and a new 8+ character password.');
      return;
    }
    setSavingPass(true);
    setPassError(null);
    setPassMsg(null);
    try {
      await changePassword(curPass, newPass);
      setCurPass('');
      setNewPass('');
      setPassMsg('Password updated!');
      setTimeout(() => setPassMsg(null), 3000);
    } catch (err) {
      setPassError(err instanceof Error ? err.message : 'Could not change password.');
    } finally {
      setSavingPass(false);
    }
  }

  async function handlePickLanguage(code: SupportedLanguage) {
    setLanguage(code);
    setLangModalOpen(false);
    await updateProfile({ preferredLanguage: code }).catch(() => {});
  }

  async function handleSelectVoiceSpeed(speed: VoiceSpeed) {
    setVoiceSpeed(speed);
    await updateProfile({ voiceSpeed: speed }).catch(() => {});
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Pressable
            onPress={() => navigate('Profile')}
            style={[styles.backBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <Ionicons name="arrow-back" size={22} color={theme.text} />
          </Pressable>
          <Text style={[styles.title, { color: theme.text }]}>{t.settingsTitle}</Text>
        </View>

        {/* Personal Info */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>👤 {t.namePlaceholder}</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t.namePlaceholder}
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { backgroundColor: theme.background, borderColor: theme.border, color: theme.text }]}
          />
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder={t.phonePlaceholder}
            placeholderTextColor={theme.textSecondary}
            keyboardType="phone-pad"
            style={[styles.input, { backgroundColor: theme.background, borderColor: theme.border, color: theme.text }]}
          />
          <TextInput
            value={ageText}
            onChangeText={setAgeText}
            placeholder={t.agePlaceholder}
            placeholderTextColor={theme.textSecondary}
            keyboardType="number-pad"
            style={[styles.input, { backgroundColor: theme.background, borderColor: theme.border, color: theme.text }]}
          />
          <TextInput
            value={allergiesText}
            onChangeText={setAllergiesText}
            placeholder={t.allergiesPlaceholder}
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { backgroundColor: theme.background, borderColor: theme.border, color: theme.text }]}
          />

          {infoError ? <Text style={{ color: theme.avoid, fontSize: 15 }}>{infoError}</Text> : null}
          {infoStatus ? <Text style={{ color: theme.good, fontSize: 15, fontFamily: FONTS.semiBold }}>✓ {infoStatus}</Text> : null}

          <Pressable
            onPress={() => void handleSaveInfo()}
            disabled={savingInfo}
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
          >
            {savingInfo ? (
              <ActivityIndicator color={theme.white} />
            ) : (
              <Text style={styles.primaryBtnText}>{t.saveChanges}</Text>
            )}
          </Pressable>
        </View>

        {/* Compact Language Row */}
        <Pressable
          onPress={() => setLangModalOpen(true)}
          style={[styles.compactRow, { backgroundColor: theme.card, borderColor: theme.border }]}
          accessibilityRole="button"
          accessibilityLabel={`${t.languageLabel}: ${currentLangItem.nativeName}`}
        >
          <Ionicons name="language-outline" size={22} color={theme.primary} />
          <Text style={[styles.compactLabel, { color: theme.text }]}>{t.languageLabel}</Text>
          <Text style={[styles.compactValue, { color: theme.primary }]}>
            {currentLangItem.nativeName}
          </Text>
          <Ionicons name="chevron-down" size={20} color={theme.textSecondary} />
        </Pressable>

        {/* Voice Speed for Listen */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>🔊 {t.voiceSpeedLabel}</Text>
          <View style={styles.speedRow}>
            {(['slow', 'normal'] as const).map((sp) => {
              const active = voiceSpeed === sp;
              return (
                <Pressable
                  key={sp}
                  onPress={() => void handleSelectVoiceSpeed(sp)}
                  style={[
                    styles.speedBtn,
                    {
                      backgroundColor: active ? theme.primary : theme.background,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 16, fontFamily: FONTS.semiBold, color: active ? theme.white : theme.text }}>
                    {sp === 'slow' ? t.speedSlow : t.speedNormal}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Change Password */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>🔒 {t.changePassword}</Text>
          <View style={[styles.passWrap, { backgroundColor: theme.background, borderColor: theme.border }]}>
            <TextInput
              value={curPass}
              onChangeText={setCurPass}
              placeholder={t.currentPasswordPlaceholder}
              placeholderTextColor={theme.textSecondary}
              secureTextEntry={!showPass}
              style={[styles.passInput, { color: theme.text }]}
            />
            <Pressable onPress={() => setShowPass((s) => !s)} style={styles.eyeBtn}>
              <Ionicons name={showPass ? 'eye-off' : 'eye'} size={20} color={theme.textSecondary} />
            </Pressable>
          </View>
          <TextInput
            value={newPass}
            onChangeText={setNewPass}
            placeholder={t.newPasswordPlaceholder}
            placeholderTextColor={theme.textSecondary}
            secureTextEntry={!showPass}
            style={[styles.input, { backgroundColor: theme.background, borderColor: theme.border, color: theme.text }]}
          />

          {passError ? <Text style={{ color: theme.avoid, fontSize: 15 }}>{passError}</Text> : null}
          {passMsg ? <Text style={{ color: theme.good, fontSize: 15, fontFamily: FONTS.semiBold }}>✓ {passMsg}</Text> : null}

          <Pressable
            onPress={() => void handleChangePassword()}
            disabled={savingPass}
            style={[styles.secondaryBtn, { borderColor: theme.primary, backgroundColor: theme.background }]}
          >
            {savingPass ? (
              <ActivityIndicator color={theme.primary} />
            ) : (
              <Text style={{ color: theme.primary, fontSize: 16, fontFamily: FONTS.heading }}>
                {t.changePassword}
              </Text>
            )}
          </Pressable>
        </View>
      </ScrollView>

      {/* Scrollable Language Picker Modal */}
      <Modal
        visible={langModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLangModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setLangModalOpen(false)} />
          <View style={[styles.modalCard, { backgroundColor: theme.background, borderColor: theme.border }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>{t.languageLabel}</Text>
              <Pressable onPress={() => setLangModalOpen(false)}>
                <Ionicons name="close" size={24} color={theme.text} />
              </Pressable>
            </View>
            <ScrollView style={{ maxHeight: 360 }}>
              {LANGUAGE_LIST.map((item) => {
                const selected = item.code === language;
                return (
                  <Pressable
                    key={item.code}
                    onPress={() => void handlePickLanguage(item.code)}
                    style={[
                      styles.langItem,
                      {
                        backgroundColor: selected ? theme.primarySoft : theme.background,
                        borderBottomColor: theme.border,
                      },
                    ]}
                  >
                    <Text style={[styles.langItemNative, { color: theme.text }]}>{item.nativeName}</Text>
                    <Text style={[styles.langItemEng, { color: theme.textSecondary }]}>
                      {item.englishName}
                    </Text>
                    {selected ? <Ionicons name="checkmark-circle" size={22} color={theme.primary} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 40, gap: 16, maxWidth: 640, width: '100%', alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontFamily: FONTS.heading },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 16, gap: 12 },
  cardTitle: { fontSize: 18, fontFamily: FONTS.heading },
  input: {
    height: 50,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 16,
    fontFamily: FONTS.body,
  },
  primaryBtn: { height: 52, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
  primaryBtnText: { color: '#FFFFFF', fontSize: 17, fontFamily: FONTS.heading },
  secondaryBtn: { height: 50, borderRadius: RADII.md, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 16,
    minHeight: 60,
  },
  compactLabel: { flex: 1, fontSize: 17, fontFamily: FONTS.semiBold },
  compactValue: { fontSize: 16, fontFamily: FONTS.heading },
  speedRow: { flexDirection: 'row', gap: 10 },
  speedBtn: {
    flex: 1,
    height: 48,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingLeft: 14,
    paddingRight: 8,
  },
  passInput: { flex: 1, fontSize: 16, fontFamily: FONTS.body },
  eyeBtn: { padding: 8 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(27,31,59,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 18,
    gap: 10,
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  langItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderRadius: RADII.sm,
  },
  langItemNative: { fontSize: 17, fontFamily: FONTS.semiBold },
  langItemEng: { flex: 1, fontSize: 14, fontFamily: FONTS.body },
});
