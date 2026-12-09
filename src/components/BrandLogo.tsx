import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/tokens';

interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
  showTagline?: boolean;
  taglineText?: string;
  inverted?: boolean;
}

export function BrandLogo({
  size = 52,
  showWordmark = true,
  showTagline = false,
  taglineText = 'Know what you eat.',
  inverted = false,
}: BrandLogoProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.row} accessibilityRole="header" accessibilityLabel="INFOod">
      <View style={[styles.badge, { borderColor: theme.border, backgroundColor: theme.white }]}>
        <Svg width={size} height={size} viewBox="0 0 1024 1024">
          <Rect x="0" y="0" width="1024" height="1024" rx="224" ry="224" fill={theme.white} />
          <Rect x="268" y="216" width="28" height="148" rx="14" fill="#16A34A" />
          <Rect x="318" y="204" width="28" height="160" rx="14" fill="#16A34A" />
          <Rect x="368" y="216" width="28" height="148" rx="14" fill="#16A34A" />
          <Path
            d="M268 338 C268 394, 304 422, 332 422 C360 422, 396 394, 396 338 L396 364 C396 416, 366 446, 332 446 C298 446, 268 416, 268 364 Z"
            fill="#16A34A"
          />
          <Rect x="298" y="408" width="68" height="404" rx="34" fill="#16A34A" />

          <Rect x="466" y="236" width="72" height="576" rx="36" fill="#E53935" />
          <Path
            d="M510 240 C612 222, 728 248, 782 326 C716 378, 608 380, 510 338 Z"
            fill="#E53935"
          />
          <Path
            d="M510 474 C596 456, 684 480, 726 544 C668 588, 582 590, 510 554 Z"
            fill="#E53935"
          />
        </Svg>
      </View>

      {showWordmark && (
        <View style={styles.textCol}>
          <Text style={styles.wordmark}>
            <Text style={{ color: inverted ? theme.white : theme.primary }}>INFO</Text>
            <Text style={{ color: inverted ? '#DCFCE7' : '#E53935' }}>od</Text>
          </Text>
          {showTagline && (
            <Text
              style={[
                styles.tagline,
                { color: inverted ? 'rgba(255,255,255,0.92)' : theme.textSecondary },
              ]}
            >
              {taglineText}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badge: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  textCol: { justifyContent: 'center' },
  wordmark: { fontSize: 26, fontFamily: FONTS.heading, letterSpacing: -0.4 },
  tagline: { fontSize: 15, fontFamily: FONTS.bodyMedium, marginTop: -2 },
});
