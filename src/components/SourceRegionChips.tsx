import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';
import { FONTS, RADII } from '../theme/tokens';
import { IngredientRegion } from '../types/models';

interface SourceRegionChipsProps {
  originType: string;
  rawMaterial: string;
  regions: IngredientRegion[];
}

export function SourceRegionChips({ originType, rawMaterial, regions }: SourceRegionChipsProps) {
  const { theme } = useTheme();
  const originEmoji =
    originType === 'animal' ? '🐄' : originType === 'lab' ? '🧪' : originType === 'mineral' ? '🪨' : '🌱';

  return (
    <View style={styles.container}>
      <View style={[styles.originCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={styles.originEmoji}>{originEmoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.originBadge, { color: theme.primary }]}>
            {originType.toUpperCase()}
          </Text>
          <Text style={[styles.rawText, { color: theme.text }]}>{rawMaterial}</Text>
        </View>
      </View>

      <View style={[styles.mapCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Svg width="100%" height={132} viewBox="0 0 360 140">
          <Rect x="0" y="0" width="360" height="140" rx="14" fill={theme.accentSoft} />
          <Path d="M35 38 Q70 22 105 42 L95 76 Q75 96 65 112 L52 80 Z" fill={theme.accent} opacity={0.4} />
          <Path d="M148 30 Q186 22 214 36 L208 60 Q188 76 196 105 L168 106 L156 72 Z" fill={theme.accent} opacity={0.4} />
          <Path d="M214 32 Q285 24 322 48 L302 82 L262 84 L232 68 Z" fill={theme.accent} opacity={0.4} />
          <Path d="M278 96 Q304 92 316 112 Q296 122 278 112 Z" fill={theme.accent} opacity={0.4} />
          {regions.map((region, idx) => {
            const x = ((region.lng + 180) / 360) * 340 + 10;
            const y = ((90 - region.lat) / 180) * 120 + 10;
            return (
              <G key={`${region.name}-${idx}`}>
                <Circle cx={x} cy={y} r={10} fill={theme.primary} opacity={0.3} />
                <Circle cx={x} cy={y} r={5} fill={theme.primary} stroke={theme.white} strokeWidth={1.8} />
              </G>
            );
          })}
        </Svg>
      </View>

      <View style={styles.list}>
        {regions.map((region, i) => (
          <View
            key={`${region.name}-${i}`}
            style={[styles.regionRow, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <Ionicons name="location" size={20} color={theme.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.regionName, { color: theme.text }]}>{region.name}</Text>
              <Text style={[styles.regionNote, { color: theme.textSecondary }]}>{region.note}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  originCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: 14,
  },
  originEmoji: { fontSize: 30 },
  originBadge: { fontSize: 12, fontFamily: FONTS.bodySemiBold, letterSpacing: 0.8 },
  rawText: { fontSize: 16, fontFamily: FONTS.semiBold },
  mapCard: { borderRadius: RADII.md, borderWidth: 1, overflow: 'hidden', padding: 6 },
  list: { gap: 8 },
  regionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  regionName: { fontSize: 16, fontFamily: FONTS.semiBold },
  regionNote: { fontSize: 14, fontFamily: FONTS.body },
});
