import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';
import { PacketScanIcon } from '../components/PacketScanIcon';
import { SkeletonBox } from '../components/SkeletonLoader';
import { getT } from '../i18n/translations';
import { speakText, stopSpeaking } from '../services/speechService';
import { useAppStore } from '../store/useAppStore';
import { useHealthStore } from '../store/useHealthStore';
import { useTheme } from '../theme/ThemeContext';
import { FONTS, RADII } from '../theme/tokens';

const CONDITION_CHIPS = [
  { key: 'Cold', emoji: '🤧' },
  { key: 'Fever', emoji: '🤒' },
  { key: 'Cough', emoji: '😷' },
  { key: 'Acidity', emoji: '🔥' },
  { key: 'Diabetes', emoji: '🩸' },
  { key: 'BP', emoji: '❤️' },
  { key: 'Pregnancy', emoji: '🤰' },
  { key: 'Child', emoji: '🧒' },
];

export function HealthModeScreen() {
  const { theme } = useTheme();
  const language = useAppStore((s) => s.language);
  const voiceSpeed = useAppStore((s) => s.voiceSpeed);
  const navigate = useAppStore((s) => s.navigate);
  const setMode = useAppStore((s) => s.setMode);
  const t = getT(language);

  const { activeCondition, guidance, isLoadingGuidance, fetchGuidance } = useHealthStore();
  const [input, setInput] = useState(activeCondition);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  async function handleSelect(cond: string) {
    const clean = cond.trim();
    if (!clean) return;
    setInput(clean);
    setMode('health');
    await fetchGuidance(clean, language);
  }

  function handleListen() {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    if (!guidance) return;
    setSpeaking(true);
    const speech = [
      guidance.condition,
      `${t.eatThis}: ${guidance.eatThis.map((e) => `${e.name}. ${e.reason}`).join('. ')}`,
      `${t.avoidThis}: ${guidance.avoidThis.map((a) => `${a.name}. ${a.reason}`).join('. ')}`,
    ].join('. ');
    speakText(speech, language, () => setSpeaking(false), voiceSpeed);
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Pressable
          onPress={() => navigate('Home')}
          style={[styles.backBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </Pressable>
        <Text style={[styles.title, { color: theme.text }]}>{t.healthTitle}</Text>
      </View>

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.chipGrid}>
          {CONDITION_CHIPS.map((c) => {
            const active = activeCondition.toLowerCase() === c.key.toLowerCase();
            return (
              <Pressable
                key={c.key}
                onPress={() => void handleSelect(c.key)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.primary : theme.background,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text style={{ fontSize: 18 }}>{c.emoji}</Text>
                <Text style={[styles.chipText, { color: active ? theme.white : theme.text }]}>
                  {c.key}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.inputRow}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Cold, Fever, Acidity, Sugar..."
            placeholderTextColor={theme.textSecondary}
            onSubmitEditing={() => void handleSelect(input)}
            style={[styles.input, { flex: 1, backgroundColor: theme.background, borderColor: theme.border, color: theme.text }]}
          />
          <Pressable
            onPress={() => void handleSelect(input)}
            style={[styles.goBtn, { backgroundColor: theme.primary }]}
          >
            {isLoadingGuidance ? <ActivityIndicator color="#fff" /> : <Ionicons name="arrow-forward" size={22} color="#fff" />}
          </Pressable>
        </View>
      </View>

      {isLoadingGuidance ? (
        <View style={{ gap: 12 }}>
          <SkeletonBox height={140} />
          <SkeletonBox height={140} />
        </View>
      ) : guidance ? (
        <View style={{ gap: 14 }}>
          <View style={styles.actionRow}>
            <Pressable
              onPress={handleListen}
              style={[
                styles.listenBtn,
                { backgroundColor: speaking ? theme.primary : theme.primarySoft, borderColor: theme.primary },
              ]}
            >
              <Ionicons
                name={speaking ? 'volume-mute' : 'volume-high'}
                size={20}
                color={speaking ? theme.white : theme.primary}
              />
              <Text style={{ fontSize: 16, fontFamily: FONTS.heading, color: speaking ? theme.white : theme.primary }}>
                {speaking ? t.stopListening : t.listen}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setMode('health');
                navigate('Scanner');
              }}
              style={[styles.scanCondBtn, { backgroundColor: theme.primary }]}
            >
              <PacketScanIcon size={22} color={theme.white} innerColor={theme.primary} />
              <Text style={{ color: theme.white, fontSize: 15, fontFamily: FONTS.heading }}>
                {t.scanFoodCardTitle}
              </Text>
            </Pressable>
          </View>

          <View style={[styles.card, { backgroundColor: theme.goodSoft, borderColor: theme.good, borderWidth: 2 }]}>
            <Text style={[styles.cardHeader, { color: theme.text }]}>😊 {t.eatThis}</Text>
            {guidance.eatThis.map((item, i) => (
              <View key={i} style={styles.foodRow}>
                <Text style={styles.foodEmoji}>{item.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.foodName, { color: theme.text }]}>{item.name}</Text>
                  <Text style={[styles.foodReason, { color: theme.textSecondary }]}>{item.reason}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={[styles.card, { backgroundColor: theme.avoidSoft, borderColor: theme.avoid, borderWidth: 2 }]}>
            <Text style={[styles.cardHeader, { color: theme.avoid }]}>😟 {t.avoidThis}</Text>
            {guidance.avoidThis.map((item, i) => (
              <View key={i} style={styles.foodRow}>
                <Text style={styles.foodEmoji}>{item.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.foodName, { color: theme.text }]}>{item.name}</Text>
                  <Text style={[styles.foodReason, { color: theme.textSecondary }]}>{item.reason}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <MedicalDisclaimer text={guidance?.disclaimer || t.disclaimer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 40, gap: 16, maxWidth: 660, width: '100%', alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 22, fontFamily: FONTS.heading },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 16, gap: 12 },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
  },
  chipText: { fontSize: 15, fontFamily: FONTS.semiBold },
  inputRow: { flexDirection: 'row', gap: 8 },
  input: { height: 50, borderRadius: RADII.md, borderWidth: 1, paddingHorizontal: 14, fontSize: 16, fontFamily: FONTS.body },
  goBtn: { width: 52, height: 50, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
  actionRow: { flexDirection: 'row', gap: 10 },
  listenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
  },
  scanCondBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: RADII.pill,
  },
  cardHeader: { fontSize: 20, fontFamily: FONTS.heading },
  foodRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingTop: 6 },
  foodEmoji: { fontSize: 26 },
  foodName: { fontSize: 17, fontFamily: FONTS.semiBold },
  foodReason: { fontSize: 15, lineHeight: 21, fontFamily: FONTS.body },
});
