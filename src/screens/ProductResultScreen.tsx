import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { HealthScoreRing } from '../components/HealthScoreRing';
import { IngredientDetailSheet } from '../components/IngredientDetailSheet';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';
import { Product3DViewer } from '../components/Product3DViewer';
import { getT } from '../i18n/translations';
import { speakText, stopSpeaking } from '../services/speechService';
import { useAppStore } from '../store/useAppStore';
import { useHistoryStore } from '../store/useHistoryStore';
import { useTheme } from '../theme/ThemeContext';
import { FONTS, RADII } from '../theme/tokens';
import { NutrientBand, ParsedIngredient } from '../types/models';

export function ProductResultScreen() {
  const { theme } = useTheme();
  const language = useAppStore((s) => s.language);
  const voiceSpeed = useAppStore((s) => s.voiceSpeed);
  const product = useAppStore((s) => s.activeProduct);
  const verdict = useAppStore((s) => s.activeHealthVerdict);
  const historyItem = useAppStore((s) => s.activeHistoryItem);
  const navigate = useAppStore((s) => s.navigate);
  const updateActiveProductFrontImage = useAppStore((s) => s.updateActiveProductFrontImage);
  const updateFrontImage = useHistoryStore((s) => s.updateFrontImage);
  const t = getT(language);

  const [selectedIngredient, setSelectedIngredient] = useState<ParsedIngredient | null>(null);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  if (!product) {
    return (
      <View style={[styles.empty, { backgroundColor: theme.background }]}>
        <Text style={{ fontSize: 16, color: theme.text }}>No food selected.</Text>
        <Pressable onPress={() => navigate('Scanner')} style={[styles.scanAgainBtn, { backgroundColor: theme.primary }]}>
          <Text style={{ color: theme.white, fontSize: 16, fontFamily: FONTS.heading }}>{t.scanFoodCardTitle}</Text>
        </Pressable>
      </View>
    );
  }

  const localizedVerdict =
    product.signal === 'good'
      ? t.goodVerdict
      : product.signal === 'okay'
      ? t.okayVerdict
      : t.avoidVerdict;

  function handleListenProduct() {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    if (!product) return;
    setSpeaking(true);
    const swaps = product.healthyAlternatives?.length
      ? `${t.eatInsteadTitle}: ${product.healthyAlternatives.map((a) => `${a.name}, ${a.reason}`).join('. ')}`
      : '';
    const speech = [
      `${product.name} by ${product.brand}`,
      localizedVerdict,
      product.beCarefulSummary || '',
      swaps,
      verdict ? `${verdict.verdict}: ${verdict.reason}` : '',
      `${t.ingredientsTitle}: ${product.ingredients
        .slice(0, 5)
        .map((i) => `${i.localName || i.name}. ${i.plainSummary}`)
        .join('. ')}`,
    ]
      .filter(Boolean)
      .join('. ');
    speakText(speech, language, () => setSpeaking(false), voiceSpeed);
  }

  async function handleFrontPhotoCaptured(dataUrl: string) {
    updateActiveProductFrontImage(dataUrl);
    if (historyItem) {
      await updateFrontImage(historyItem.id, dataUrl).catch(() => {});
    }
  }

  const bandLabel = (band: NutrientBand) =>
    band === 'high' ? t.high : band === 'medium' ? t.medium : t.low;
  const bandColor = (band: NutrientBand) =>
    band === 'high' ? theme.avoid : band === 'medium' ? theme.careful : theme.good;

  const nutr = product.nutritionPer100g;

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.navRow}>
          <Pressable
            onPress={() => navigate('Home')}
            style={[styles.iconBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <Ionicons name="arrow-back" size={22} color={theme.text} />
          </Pressable>

          <Pressable
            onPress={handleListenProduct}
            style={[
              styles.listenBtn,
              { backgroundColor: speaking ? theme.primary : theme.primarySoft, borderColor: theme.primary },
            ]}
          >
            <Ionicons
              name={speaking ? 'volume-mute' : 'volume-high'}
              size={22}
              color={speaking ? theme.white : theme.primary}
            />
            <Text style={[styles.listenText, { color: speaking ? theme.white : theme.primary }]}>
              {speaking ? t.stopListening : t.listen}
            </Text>
          </Pressable>
        </View>

        <Product3DViewer
          productName={product.name}
          brand={product.brand}
          packagingType={product.packagingType}
          brandColors={product.brandColors}
          isVeg={product.isVeg}
          frontImageUrl={product.frontImageUrl}
          onCaptureFrontPhoto={(url) => void handleFrontPhotoCaptured(url)}
        />

        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.summaryRow}>
            <View style={{ flex: 1, gap: 6 }}>
              <View style={styles.brandRow}>
                <Text style={[styles.brand, { color: theme.primary }]}>{product.brand}</Text>
                {product.isVeg !== null && (
                  <View style={styles.vegWrap}>
                    <View
                      style={[
                        styles.vegBox,
                        { borderColor: product.isVeg ? theme.good : theme.avoid, backgroundColor: theme.white },
                      ]}
                    >
                      <View
                        style={[
                          styles.vegDot,
                          { backgroundColor: product.isVeg ? theme.good : theme.avoid },
                        ]}
                      />
                    </View>
                    <Text style={{ fontSize: 13, fontFamily: FONTS.bodySemiBold, color: theme.textSecondary }}>
                      {product.isVeg ? t.vegLabel : t.nonVegLabel}
                    </Text>
                  </View>
                )}
              </View>

              <Text style={[styles.productName, { color: theme.text }]}>{product.name}</Text>
              <Text style={[styles.verdictLine, { color: theme.text }]}>{localizedVerdict}</Text>
            </View>
            <HealthScoreRing score={product.healthScore} signal={product.signal} />
          </View>
        </View>

        {verdict && (
          <View
            style={[
              styles.card,
              {
                backgroundColor:
                  verdict.signal === 'good'
                    ? theme.goodSoft
                    : verdict.signal === 'okay'
                    ? theme.carefulSoft
                    : theme.avoidSoft,
                borderColor:
                  verdict.signal === 'good'
                    ? theme.good
                    : verdict.signal === 'okay'
                    ? theme.careful
                    : theme.avoid,
                borderWidth: 2,
              },
            ]}
          >
            <Text style={[styles.healthVerdictTitle, { color: theme.text }]}>
              {verdict.signal === 'good' ? '😊' : verdict.signal === 'okay' ? '😐' : '😟'}{' '}
              {verdict.verdict} ({verdict.condition})
            </Text>
            <Text style={[styles.healthVerdictReason, { color: theme.text }]}>{verdict.reason}</Text>
            <MedicalDisclaimer text={verdict.disclaimer} />
          </View>
        )}

        {product.beCarefulSummary ? (
          <View style={[styles.carefulBox, { backgroundColor: theme.avoidSoft, borderColor: theme.avoid }]}>
            <Text style={[styles.carefulTitle, { color: theme.avoid }]}>⚠️ {t.beCarefulTitle}</Text>
            <Text style={[styles.carefulBody, { color: theme.text }]}>{product.beCarefulSummary}</Text>
          </View>
        ) : null}

        {/* What you can eat instead (Healthier Alternatives) */}
        {product.healthyAlternatives && product.healthyAlternatives.length > 0 && (
          <View style={[styles.swapCard, { backgroundColor: theme.goodSoft, borderColor: theme.good }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              🌿 {t.eatInsteadTitle}
            </Text>
            {product.healthyAlternatives.map((alt, i) => (
              <View key={i} style={styles.swapRow}>
                <Text style={styles.swapEmoji}>{alt.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.swapName, { color: theme.text }]}>{alt.name}</Text>
                  <Text style={[styles.swapReason, { color: theme.textSecondary }]}>{alt.reason}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {product.grainsAndCereals.length > 0 && (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>{t.grainsTitle}</Text>
            <View style={styles.grainRow}>
              {product.grainsAndCereals.map((g) => (
                <View
                  key={g.grain}
                  style={[styles.grainChip, { backgroundColor: theme.background, borderColor: theme.border }]}
                >
                  <Text style={styles.grainEmoji}>{g.iconEmoji}</Text>
                  <Text style={[styles.grainText, { color: theme.text }]}>{g.grain}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>{t.nutritionPer100g}</Text>
          {[
            { label: `🍬 ${t.sugar}`, val: `${nutr.sugar_g}g`, band: nutr.sugarLevel, pct: Math.min(100, (nutr.sugar_g / 30) * 100) },
            { label: `🧂 ${t.salt}`, val: `${nutr.salt_g}g`, band: nutr.saltLevel, pct: Math.min(100, (nutr.salt_g / 2.5) * 100) },
            { label: `🛢️ ${t.fat}`, val: `${nutr.fat_g}g`, band: nutr.fatLevel, pct: Math.min(100, (nutr.fat_g / 35) * 100) },
          ].map((row) => (
            <View key={row.label} style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 16, fontFamily: FONTS.semiBold, color: theme.text }}>{row.label}</Text>
                <View style={[styles.bandPill, { backgroundColor: bandColor(row.band) }]}>
                  <Text style={styles.bandPillText}>
                    {bandLabel(row.band)} ({row.val})
                  </Text>
                </View>
              </View>
              <View style={[styles.barTrack, { backgroundColor: theme.border }]}>
                <View
                  style={[
                    styles.barFill,
                    { width: `${Math.max(10, Math.round(row.pct))}%`, backgroundColor: bandColor(row.band) },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>

        <View style={styles.ingSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            {t.ingredientsTitle} ({product.ingredients.length})
          </Text>

          {product.ingredients.map((ing) => {
            const dotColor =
              ing.signal === 'good' ? theme.good : ing.signal === 'okay' ? theme.careful : theme.avoid;
            return (
              <Pressable
                key={ing.normalizedName}
                onPress={() => setSelectedIngredient(ing)}
                style={[styles.ingCard, { backgroundColor: theme.card, borderColor: theme.border }]}
              >
                <View style={styles.ingHeader}>
                  <Text style={styles.ingEmoji}>{ing.iconEmoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.ingName, { color: theme.text }]}>
                      {ing.localName && ing.localName !== ing.name
                        ? `${ing.localName} (${ing.name})`
                        : ing.name}
                    </Text>
                    <Text style={[styles.ingPlain, { color: theme.textSecondary }]}>
                      {ing.plainSummary}
                    </Text>
                  </View>
                  <View style={[styles.colorDot, { backgroundColor: dotColor }]} />
                  <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
                </View>

                <View style={styles.quickPoints}>
                  {ing.advantages.slice(0, 2).map((a, i) => (
                    <Text key={`a-${i}`} style={[styles.pointText, { color: theme.text }]}>
                      ✅ {a}
                    </Text>
                  ))}
                  {ing.disadvantages.slice(0, 2).map((d, i) => (
                    <Text key={`d-${i}`} style={[styles.pointText, { color: theme.text }]}>
                      ❌ {d}
                    </Text>
                  ))}
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <IngredientDetailSheet
        ingredient={selectedIngredient}
        onClose={() => setSelectedIngredient(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 40, gap: 16, maxWidth: 660, width: '100%', alignSelf: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  scanAgainBtn: { paddingHorizontal: 22, paddingVertical: 14, borderRadius: RADII.lg },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
  },
  listenText: { fontSize: 16, fontFamily: FONTS.heading },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 18, gap: 12 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  brand: { fontSize: 14, fontFamily: FONTS.heading, textTransform: 'uppercase' },
  vegWrap: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  vegBox: { width: 16, height: 16, borderWidth: 1.8, alignItems: 'center', justifyContent: 'center' },
  vegDot: { width: 8, height: 8, borderRadius: 4 },
  productName: { fontSize: 22, fontFamily: FONTS.heading },
  verdictLine: { fontSize: 16, fontFamily: FONTS.semiBold },
  healthVerdictTitle: { fontSize: 19, fontFamily: FONTS.heading },
  healthVerdictReason: { fontSize: 16, lineHeight: 22, fontFamily: FONTS.bodyMedium },
  carefulBox: { borderRadius: RADII.lg, borderWidth: 2, padding: 16, gap: 6 },
  carefulTitle: { fontSize: 18, fontFamily: FONTS.heading },
  carefulBody: { fontSize: 16, lineHeight: 22, fontFamily: FONTS.semiBold },
  swapCard: { borderRadius: RADII.lg, borderWidth: 2, padding: 18, gap: 10 },
  swapRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingTop: 4 },
  swapEmoji: { fontSize: 26 },
  swapName: { fontSize: 16, fontFamily: FONTS.semiBold },
  swapReason: { fontSize: 14, lineHeight: 20, fontFamily: FONTS.body },
  sectionTitle: { fontSize: 20, fontFamily: FONTS.heading },
  grainRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  grainChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  grainEmoji: { fontSize: 18 },
  grainText: { fontSize: 15, fontFamily: FONTS.semiBold },
  bandPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADII.pill },
  bandPillText: { color: '#FFFFFF', fontSize: 13, fontFamily: FONTS.heading },
  barTrack: { height: 10, borderRadius: 5, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 5 },
  ingSection: { gap: 12 },
  ingCard: { borderRadius: RADII.lg, borderWidth: 1, padding: 16, gap: 10 },
  ingHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ingEmoji: { fontSize: 30 },
  ingName: { fontSize: 17, fontFamily: FONTS.heading },
  ingPlain: { fontSize: 15, lineHeight: 21, fontFamily: FONTS.body },
  colorDot: { width: 14, height: 14, borderRadius: 7 },
  quickPoints: { gap: 4, paddingLeft: 42 },
  pointText: { fontSize: 15, lineHeight: 21, fontFamily: FONTS.body },
});
