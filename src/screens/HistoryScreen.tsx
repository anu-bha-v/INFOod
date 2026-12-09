import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SkeletonBox } from '../components/SkeletonLoader';
import { getT } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { useHistoryStore } from '../store/useHistoryStore';
import { useTheme } from '../theme/ThemeContext';
import { FONTS, RADII } from '../theme/tokens';

export function HistoryScreen() {
  const { theme } = useTheme();
  const language = useAppStore((s) => s.language);
  const navigate = useAppStore((s) => s.navigate);
  const openProductResult = useAppStore((s) => s.openProductResult);
  const { items, isLoading, fetchHistory, deleteItem } = useHistoryStore();
  const t = getT(language);

  useEffect(() => {
    void fetchHistory();
  }, [fetchHistory]);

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
        <Text style={[styles.title, { color: theme.text }]}>{t.navHistory}</Text>
      </View>

      {isLoading && items.length === 0 ? (
        <View style={{ gap: 12 }}>
          <SkeletonBox height={86} />
          <SkeletonBox height={86} />
        </View>
      ) : items.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={{ fontSize: 40 }}>🛍️</Text>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>{t.noScansYet}</Text>
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          {items.map((entry) => {
            const p = entry.productSnapshot;
            const dateLabel = new Date(entry.scannedAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
            });
            const face = p.signal === 'good' ? '😊' : p.signal === 'okay' ? '😐' : '😟';

            return (
              <View
                key={entry.id}
                style={[styles.rowCard, { backgroundColor: theme.card, borderColor: theme.border }]}
              >
                <Pressable
                  style={styles.rowMain}
                  onPress={() =>
                    openProductResult({
                      product: p,
                      healthVerdict: entry.healthVerdict,
                      historyItem: entry,
                    })
                  }
                >
                  {entry.frontImageUrl ? (
                    <Image source={{ uri: entry.frontImageUrl }} style={styles.thumb} />
                  ) : (
                    <View
                      style={[
                        styles.thumbFallback,
                        { backgroundColor: p.brandColors?.[0] || theme.primary },
                      ]}
                    >
                      <Text style={styles.thumbBrand} numberOfLines={1}>
                        {p.brand}
                      </Text>
                    </View>
                  )}

                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={[styles.itemName, { color: theme.text }]} numberOfLines={2}>
                      {entry.productName}
                    </Text>
                    <Text style={[styles.itemDate, { color: theme.textSecondary }]}>
                      {face} {dateLabel}
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => void deleteItem(entry.id)}
                  style={[styles.delBtn, { backgroundColor: theme.avoidSoft }]}
                  accessibilityLabel={`Delete ${entry.productName}`}
                >
                  <Ionicons name="trash-outline" size={20} color={theme.avoid} />
                </Pressable>
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 20,
    paddingBottom: 40,
    gap: 16,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 22, fontFamily: FONTS.heading },
  emptyCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    gap: 10,
  },
  emptyText: { fontSize: 16, fontFamily: FONTS.body, textAlign: 'center', lineHeight: 22 },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  rowMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  thumb: { width: 62, height: 62, borderRadius: RADII.sm, resizeMode: 'cover' },
  thumbFallback: {
    width: 62,
    height: 62,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  thumbBrand: { color: '#FFFFFF', fontSize: 12, fontFamily: FONTS.heading },
  itemName: { fontSize: 17, fontFamily: FONTS.semiBold },
  itemDate: { fontSize: 14, fontFamily: FONTS.bodyMedium },
  delBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
