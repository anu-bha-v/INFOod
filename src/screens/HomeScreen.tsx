import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BrandLogo } from '../components/BrandLogo';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';
import { ModeToggle } from '../components/ModeToggle';
import { PacketScanIcon } from '../components/PacketScanIcon';
import { SkeletonBox } from '../components/SkeletonLoader';
import { getT } from '../i18n/translations';
import { speakText, stopSpeaking } from '../services/speechService';
import { useAppStore } from '../store/useAppStore';
import { useAuthStore } from '../store/useAuthStore';
import { useHealthStore } from '../store/useHealthStore';
import { useHistoryStore } from '../store/useHistoryStore';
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

export function HomeScreen() {
  const { theme } = useTheme();
  const user = useAuthStore((s) => s.user);
  const language = useAppStore((s) => s.language);
  const voiceSpeed = useAppStore((s) => s.voiceSpeed);
  const mode = useAppStore((s) => s.mode);
  const setMode = useAppStore((s) => s.setMode);
  const navigate = useAppStore((s) => s.navigate);
  const openProductResult = useAppStore((s) => s.openProductResult);

  const { activeCondition, guidance, isLoadingGuidance, fetchGuidance } = useHealthStore();
  const items = useHistoryStore((s) => s.items);
  const fetchHistory = useHistoryStore((s) => s.fetchHistory);
  const t = getT(language);

  const [conditionInput, setConditionInput] = useState(activeCondition);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    void fetchHistory();
    return () => stopSpeaking();
  }, [fetchHistory]);

  async function handlePickCondition(cond: string) {
    const clean = cond.trim();
    if (!clean) return;
    setConditionInput(clean);
    await fetchGuidance(clean, language);
  }

  function handleListenGuidance() {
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

  const headerColors: [string, string, string] =
    mode === 'health'
      ? ['#B71C1C', '#E53935', '#F87171']
      : ['#15803D', '#16A34A', '#22C55E'];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={styles.outer}
      keyboardShouldPersistTaps="handled"
    >
      {/* Dynamic Header: Fresh Green in Normal mode, Caring Red in Health mode */}
      <LinearGradient
        colors={headerColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={styles.headerInner}>
          <BrandLogo size={42} showWordmark inverted />

          <Text style={styles.greeting}>
            {t.hello}, {user?.name || 'Friend'} 👋
          </Text>

          <ModeToggle
            mode={mode}
            onChange={(next) => {
              setMode(next);
            }}
          />
        </View>
      </LinearGradient>

      {/* Rounded White Content Sheet */}
      <View style={[styles.whiteSheet, { backgroundColor: theme.background }]}>
        {/* Inline Health Section right on Home when Health Mode is switched on */}
        {mode === 'health' && (
          <View style={styles.healthSection}>
            <View
              style={[
                styles.careBanner,
                { backgroundColor: theme.primarySoft, borderColor: theme.primary },
              ]}
            >
              <Ionicons name="heart" size={24} color={theme.primary} />
              <Text style={[styles.careText, { color: theme.text }]}>{t.healthCareMessage}</Text>
            </View>

            <View style={[styles.healthCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>{t.healthTitle}</Text>
              <View style={styles.chipGrid}>
                {CONDITION_CHIPS.map((c) => {
                  const active = activeCondition.toLowerCase() === c.key.toLowerCase();
                  return (
                    <Pressable
                      key={c.key}
                      onPress={() => void handlePickCondition(c.key)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: active ? theme.primary : theme.background,
                          borderColor: active ? theme.primary : theme.border,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 17 }}>{c.emoji}</Text>
                      <Text style={[styles.chipText, { color: active ? theme.white : theme.text }]}>
                        {c.key}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.inputRow}>
                <TextInput
                  value={conditionInput}
                  onChangeText={setConditionInput}
                  placeholder="Cold, Fever, Acidity, Diabetes..."
                  placeholderTextColor={theme.textSecondary}
                  onSubmitEditing={() => void handlePickCondition(conditionInput)}
                  style={[
                    styles.input,
                    { flex: 1, backgroundColor: theme.background, borderColor: theme.border, color: theme.text },
                  ]}
                />
                <Pressable
                  onPress={() => void handlePickCondition(conditionInput)}
                  style={[styles.goBtn, { backgroundColor: theme.primary }]}
                >
                  {isLoadingGuidance ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Ionicons name="arrow-forward" size={22} color="#fff" />
                  )}
                </Pressable>
              </View>
            </View>

            {isLoadingGuidance ? (
              <View style={{ gap: 10 }}>
                <SkeletonBox height={120} />
                <SkeletonBox height={120} />
              </View>
            ) : guidance ? (
              <View style={{ gap: 12 }}>
                <Pressable
                  onPress={handleListenGuidance}
                  style={[
                    styles.listenBtn,
                    {
                      backgroundColor: speaking ? theme.primary : theme.primarySoft,
                      borderColor: theme.primary,
                    },
                  ]}
                >
                  <Ionicons
                    name={speaking ? 'volume-mute' : 'volume-high'}
                    size={20}
                    color={speaking ? theme.white : theme.primary}
                  />
                  <Text
                    style={{
                      fontSize: 15,
                      fontFamily: FONTS.heading,
                      color: speaking ? theme.white : theme.primary,
                    }}
                  >
                    {speaking ? t.stopListening : t.listen}
                  </Text>
                </Pressable>

                <View
                  style={[
                    styles.adviceCard,
                    { backgroundColor: theme.goodSoft, borderColor: theme.good },
                  ]}
                >
                  <Text style={[styles.adviceHeader, { color: theme.text }]}>😊 {t.eatThis}</Text>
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

                <View
                  style={[
                    styles.adviceCard,
                    { backgroundColor: theme.avoidSoft, borderColor: theme.avoid },
                  ]}
                >
                  <Text style={[styles.adviceHeader, { color: theme.avoid }]}>😟 {t.avoidThis}</Text>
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

                <MedicalDisclaimer text={guidance.disclaimer} />
              </View>
            ) : null}
          </View>
        )}

        {/* Big "Scan or enter a food" Card */}
        <Pressable
          onPress={() => navigate('Scanner')}
          style={({ pressed }) => [
            styles.scanCard,
            {
              backgroundColor: theme.primary,
              shadowColor: theme.primary,
              opacity: pressed ? 0.92 : 1,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel={t.scanFoodCardTitle}
        >
          <View style={styles.scanIconCircle}>
            <PacketScanIcon size={44} color={theme.white} innerColor={theme.primary} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.scanCardTitle}>{t.scanFoodCardTitle}</Text>
            <Text style={styles.scanCardSub}>{t.scanFoodCardSub}</Text>
          </View>
          <Ionicons name="chevron-forward-circle" size={32} color={theme.white} />
        </Pressable>

        {/* Recently Scanned Row */}
        <View style={styles.recentSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>{t.recentlyScanned}</Text>

          {items.length === 0 ? (
            <View style={[styles.emptyBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={styles.emptyEmoji}>🍽️</Text>
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>{t.noScansYet}</Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recentRow}
            >
              {items.slice(0, 8).map((entry) => {
                const p = entry.productSnapshot;
                const sigColor =
                  p.signal === 'good' ? theme.good : p.signal === 'okay' ? theme.careful : theme.avoid;
                const face = p.signal === 'good' ? '😊' : p.signal === 'okay' ? '😐' : '😟';
                return (
                  <Pressable
                    key={entry.id}
                    onPress={() =>
                      openProductResult({
                        product: p,
                        healthVerdict: entry.healthVerdict,
                        historyItem: entry,
                      })
                    }
                    style={[styles.recentCard, { backgroundColor: theme.card, borderColor: theme.border }]}
                  >
                    {entry.frontImageUrl ? (
                      <Image source={{ uri: entry.frontImageUrl }} style={styles.thumb} />
                    ) : (
                      <View
                        style={[
                          styles.thumbPlaceholder,
                          { backgroundColor: p.brandColors?.[0] || theme.primary },
                        ]}
                      >
                        <Text style={styles.thumbBrand} numberOfLines={1}>
                          {p.brand}
                        </Text>
                      </View>
                    )}
                    <Text style={[styles.recentName, { color: theme.text }]} numberOfLines={2}>
                      {entry.productName}
                    </Text>
                    <View style={[styles.signalBadge, { backgroundColor: sigColor }]}>
                      <Text style={styles.signalBadgeText}>
                        {face} {p.healthScore}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  outer: { flexGrow: 1 },
  headerGradient: {
    paddingTop: 22,
    paddingBottom: 38,
    paddingHorizontal: 22,
  },
  headerInner: {
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
    gap: 16,
  },
  greeting: {
    color: '#FFFFFF',
    fontSize: 26,
    fontFamily: FONTS.heading,
    letterSpacing: -0.3,
  },
  whiteSheet: {
    flex: 1,
    marginTop: -22,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
    gap: 20,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  healthSection: { gap: 14 },
  careBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    padding: 16,
  },
  careText: { flex: 1, fontSize: 16, lineHeight: 22, fontFamily: FONTS.semiBold },
  healthCard: { borderRadius: RADII.lg, borderWidth: 1, padding: 16, gap: 12 },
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
  input: {
    height: 50,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 16,
    fontFamily: FONTS.body,
  },
  goBtn: { width: 52, height: 50, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
  listenBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
  },
  adviceCard: { borderRadius: RADII.lg, borderWidth: 2, padding: 16, gap: 10 },
  adviceHeader: { fontSize: 19, fontFamily: FONTS.heading },
  foodRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingTop: 4 },
  foodEmoji: { fontSize: 24 },
  foodName: { fontSize: 16, fontFamily: FONTS.semiBold },
  foodReason: { fontSize: 14, lineHeight: 20, fontFamily: FONTS.body },
  scanCard: {
    borderRadius: RADII.lg,
    padding: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 16,
    elevation: 4,
  },
  scanIconCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanCardTitle: { color: '#FFFFFF', fontSize: 21, fontFamily: FONTS.heading },
  scanCardSub: { color: 'rgba(255,255,255,0.95)', fontSize: 15, fontFamily: FONTS.bodyMedium },
  recentSection: { gap: 12 },
  sectionTitle: { fontSize: 20, fontFamily: FONTS.heading },
  emptyBox: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 22,
    alignItems: 'center',
    gap: 8,
  },
  emptyEmoji: { fontSize: 36 },
  emptyText: { fontSize: 16, fontFamily: FONTS.body, textAlign: 'center', lineHeight: 22 },
  recentRow: { gap: 12, paddingVertical: 4 },
  recentCard: {
    width: 152,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  thumb: { width: '100%', height: 92, borderRadius: RADII.sm, resizeMode: 'cover' },
  thumbPlaceholder: {
    width: '100%',
    height: 92,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  thumbBrand: { color: '#FFFFFF', fontSize: 16, fontFamily: FONTS.heading },
  recentName: { fontSize: 15, fontFamily: FONTS.semiBold, minHeight: 40 },
  signalBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  signalBadgeText: { color: '#FFFFFF', fontSize: 13, fontFamily: FONTS.heading },
});
