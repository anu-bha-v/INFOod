import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getT } from '../i18n/translations';
import { apiRequest } from '../services/apiClient';
import { cacheIngredientLocally, getLocalCachedIngredient } from '../services/offlineCache';
import { speakText, stopSpeaking } from '../services/speechService';
import { useAppStore } from '../store/useAppStore';
import { useTheme } from '../theme/ThemeContext';
import { FONTS, RADII } from '../theme/tokens';
import { IngredientDetail, ParsedIngredient } from '../types/models';
import { MedicalDisclaimer } from './MedicalDisclaimer';
import { ProcessTimeline } from './ProcessTimeline';
import { SkeletonBox } from './SkeletonLoader';
import { SourceRegionChips } from './SourceRegionChips';

type TabKey = 'source' | 'process' | 'goodbad';

interface IngredientDetailSheetProps {
  ingredient: ParsedIngredient | null;
  onClose: () => void;
}

export function IngredientDetailSheet({ ingredient, onClose }: IngredientDetailSheetProps) {
  const { theme } = useTheme();
  const language = useAppStore((s) => s.language);
  const voiceSpeed = useAppStore((s) => s.voiceSpeed);
  const t = getT(language);

  const [activeTab, setActiveTab] = useState<TabKey>('source');
  const [detail, setDetail] = useState<IngredientDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!ingredient) {
      stopSpeaking();
      setSpeaking(false);
      setDetail(null);
      return;
    }

    setActiveTab('source');
    let cancelled = false;

    async function load() {
      if (!ingredient) return;
      setLoading(true);
      const local = await getLocalCachedIngredient(ingredient.normalizedName, language);
      if (local && !cancelled) {
        setDetail(local);
        setLoading(false);
        return;
      }

      try {
        const res = await apiRequest<{ detail: IngredientDetail }>(
          `/api/ingredients/${encodeURIComponent(ingredient.name)}?lang=${language}`
        );
        if (!cancelled) {
          setDetail(res.detail);
          await cacheIngredientLocally(res.detail);
        }
      } catch {
        // Fallback directly from parsed summary if offline
        if (!cancelled) {
          setDetail({
            name: ingredient.name,
            localName: ingredient.localName ?? ingredient.name,
            normalizedName: ingredient.normalizedName,
            language,
            iconEmoji: ingredient.iconEmoji,
            signal: ingredient.signal,
            overview: ingredient.plainSummary,
            advantages: ingredient.advantages,
            disadvantages: ingredient.disadvantages,
            source: {
              originType: ingredient.isAdditive ? 'lab' : 'crop',
              rawMaterial: ingredient.name,
              regions: [{ name: 'India', lat: 21.1, lng: 79.0, note: 'Indian food source' }],
            },
            process: {
              totalTime: '~4-6 hours',
              steps: [
                { stepNumber: 1, title: 'Collect', description: 'Raw material is gathered.', duration: '2 hours' },
                { stepNumber: 2, title: 'Clean & Prepare', description: 'Washed and milled.', duration: '2 hours' },
                { stepNumber: 3, title: 'Prepare & Pack', description: 'Added to the food or dish.', duration: '1 hour' },
              ],
            },
            disclaimer: t.disclaimer,
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
      stopSpeaking();
    };
  }, [ingredient, language, t.disclaimer]);

  function handleListen() {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    if (!detail) return;
    setSpeaking(true);
    const speechBody = [
      detail.localName || detail.name,
      detail.overview,
      `${t.advantages}: ${detail.advantages.join('. ')}`,
      `${t.disadvantages}: ${detail.disadvantages.join('. ')}`,
    ].join('. ');
    speakText(speechBody, language, () => setSpeaking(false), voiceSpeed);
  }

  return (
    <Modal visible={Boolean(ingredient)} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={styles.dismissArea} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: theme.background, borderColor: theme.border }]}>
          <View style={[styles.handle, { backgroundColor: theme.border }]} />

          <View style={styles.headerRow}>
            <View style={[styles.iconCircle, { backgroundColor: theme.card }]}>
              <Text style={styles.emoji}>{ingredient?.iconEmoji ?? '🌿'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: theme.text }]}>
                {detail?.localName && detail.localName !== detail.name
                  ? `${detail.localName} (${detail.name})`
                  : ingredient?.name}
              </Text>
              <Text style={[styles.overviewMini, { color: theme.textSecondary }]} numberOfLines={2}>
                {detail?.overview ?? ingredient?.plainSummary}
              </Text>
            </View>

            <Pressable
              onPress={handleListen}
              style={[
                styles.listenBtn,
                { backgroundColor: speaking ? theme.primary : theme.primarySoft },
              ]}
              accessibilityLabel={speaking ? t.stopListening : t.listen}
            >
              <Ionicons
                name={speaking ? 'volume-mute' : 'volume-high'}
                size={20}
                color={speaking ? theme.white : theme.primary}
              />
              <Text style={{ fontSize: 13, fontFamily: FONTS.semiBold, color: speaking ? theme.white : theme.primary }}>
                {speaking ? t.stopListening : t.listen}
              </Text>
            </Pressable>

            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.card }]}
              accessibilityLabel="Close"
            >
              <Ionicons name="close" size={22} color={theme.text} />
            </Pressable>
          </View>

          {/* 3 Big Tabs */}
          <View style={styles.tabRow}>
            {(
              [
                { key: 'source', label: t.tabSource },
                { key: 'process', label: t.tabProcess },
                { key: 'goodbad', label: t.tabGoodBad },
              ] as const
            ).map((tab) => {
              const selected = tab.key === activeTab;
              return (
                <Pressable
                  key={tab.key}
                  onPress={() => setActiveTab(tab.key)}
                  style={[
                    styles.tabBtn,
                    {
                      backgroundColor: selected ? theme.primary : theme.card,
                      borderColor: selected ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.tabText,
                      { color: selected ? theme.white : theme.text },
                    ]}
                    numberOfLines={2}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={styles.bodyContent}>
            {loading ? (
              <View style={{ gap: 12 }}>
                <SkeletonBox height={90} />
                <SkeletonBox height={120} />
              </View>
            ) : detail ? (
              <>
                {activeTab === 'source' && (
                  <SourceRegionChips
                    originType={detail.source.originType}
                    rawMaterial={detail.source.rawMaterial}
                    regions={detail.source.regions}
                  />
                )}

                {activeTab === 'process' && (
                  <ProcessTimeline
                    totalTime={detail.process.totalTime}
                    steps={detail.process.steps}
                  />
                )}

                {activeTab === 'goodbad' && (
                  <View style={{ gap: 12 }}>
                    <View style={[styles.gbCard, { backgroundColor: theme.goodSoft, borderColor: theme.good }]}>
                      <Text style={[styles.gbTitle, { color: theme.text }]}>✅ {t.advantages}</Text>
                      {detail.advantages.map((a, i) => (
                        <Text key={i} style={[styles.gbText, { color: theme.text }]}>
                          • {a}
                        </Text>
                      ))}
                    </View>

                    <View style={[styles.gbCard, { backgroundColor: theme.avoidSoft, borderColor: theme.avoid }]}>
                      <Text style={[styles.gbTitle, { color: theme.text }]}>❌ {t.disadvantages}</Text>
                      {detail.disadvantages.map((d, i) => (
                        <Text key={i} style={[styles.gbText, { color: theme.text }]}>
                          • {d}
                        </Text>
                      ))}
                    </View>
                  </View>
                )}

                <View style={{ marginTop: 14 }}>
                  <MedicalDisclaimer text={detail.disclaimer} />
                </View>
              </>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(43,43,43,0.5)', justifyContent: 'flex-end' },
  dismissArea: { flex: 1 },
  sheet: {
    maxHeight: '85%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    paddingTop: 10,
    paddingHorizontal: 18,
    paddingBottom: 24,
    gap: 12,
  },
  handle: { width: 46, height: 5, borderRadius: 3, alignSelf: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconCircle: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 26 },
  title: { fontSize: 18, fontFamily: FONTS.heading },
  overviewMini: { fontSize: 14, fontFamily: FONTS.body },
  listenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: RADII.pill,
  },
  closeBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  tabRow: { flexDirection: 'row', gap: 8 },
  tabBtn: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: { fontSize: 13, fontFamily: FONTS.semiBold, textAlign: 'center' },
  bodyContent: { paddingBottom: 20 },
  gbCard: { borderRadius: RADII.md, borderWidth: 1.5, padding: 14, gap: 6 },
  gbTitle: { fontSize: 17, fontFamily: FONTS.heading },
  gbText: { fontSize: 16, lineHeight: 22, fontFamily: FONTS.body },
});
