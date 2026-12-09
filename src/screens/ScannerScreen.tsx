import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getT } from '../i18n/translations';
import { ApiError, apiRequest } from '../services/apiClient';
import { cacheProductLocally, getLocalCachedProduct } from '../services/offlineCache';
import { useAppStore } from '../store/useAppStore';
import { useHealthStore } from '../store/useHealthStore';
import { useTheme } from '../theme/ThemeContext';
import { FONTS, RADII } from '../theme/tokens';
import { HealthVerdict, HistoryEntry, ProductRecord } from '../types/models';

const INDIA_SAMPLES = [
  { code: '8901719110016', name: 'Parle-G Biscuits' },
  { code: '8901491101837', name: 'Kurkure Masala Munch' },
  { code: '8901058851234', name: 'Maggi Masala Noodles' },
  { code: 'dish_samosa', name: 'Punjabi Aloo Samosa' },
  { code: 'dish_masala_dosa', name: 'Masala Dosa' },
  { code: '8901063091115', name: 'Frooti Mango Drink' },
];

export function ScannerScreen() {
  const { theme } = useTheme();
  const language = useAppStore((s) => s.language);
  const mode = useAppStore((s) => s.mode);
  const navigate = useAppStore((s) => s.navigate);
  const openProductResult = useAppStore((s) => s.openProductResult);
  const activeCondition = useHealthStore((s) => s.activeCondition);
  const t = getT(language);

  const [permission, requestPermission] = useCameraPermissions();
  const [torchOn, setTorchOn] = useState(false);
  const [fallbackPanel, setFallbackPanel] = useState<'none' | 'type' | 'ocr'>('type');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ProductRecord[]>([]);
  const [ocrText, setOcrText] = useState('');
  const [ocrName, setOcrName] = useState('');
  const [frontPhoto, setFrontPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scanLockRef = useRef(false);

  async function handleBarcode(code: string) {
    const clean = code.trim();
    if (!clean || loading) return;
    setLoading(true);
    setError(null);

    try {
      const qs = new URLSearchParams({ mode, lang: language });
      if (mode === 'health' && activeCondition) qs.set('condition', activeCondition);
      const res = await apiRequest<{
        product: ProductRecord;
        healthVerdict: HealthVerdict | null;
        historyItem: HistoryEntry;
      }>(`/api/products/barcode/${encodeURIComponent(clean)}?${qs.toString()}`);

      await cacheProductLocally(res.product);
      openProductResult(res);
    } catch (err) {
      const local = await getLocalCachedProduct(clean, language);
      if (local) {
        openProductResult({ product: local, healthVerdict: null, historyItem: null });
        return;
      }
      if (err instanceof ApiError && err.suggestOcrFallback) {
        setError(err.message);
        setFallbackPanel('ocr');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to look up food right now.');
      }
    } finally {
      setLoading(false);
      setTimeout(() => {
        scanLockRef.current = false;
      }, 1600);
    }
  }

  async function handleNameSearch() {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{ products: ProductRecord[] }>(
        `/api/products/search?q=${encodeURIComponent(searchQuery)}&lang=${language}`
      );
      setSearchResults(res.products);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSelectProduct(p: ProductRecord) {
    setLoading(true);
    try {
      const res = await apiRequest<{
        product: ProductRecord;
        healthVerdict: HealthVerdict | null;
        historyItem: HistoryEntry;
      }>('/api/products/select', {
        method: 'POST',
        body: {
          barcode: p.barcode,
          productId: p.id,
          mode,
          condition: mode === 'health' ? activeCondition : undefined,
          language,
        },
      });
      await cacheProductLocally(res.product);
      openProductResult(res);
    } catch {
      openProductResult({ product: p, healthVerdict: null, historyItem: null });
    } finally {
      setLoading(false);
    }
  }

  async function handleCaptureIngredientsPhoto() {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      const res = perm.granted
        ? await ImagePicker.launchCameraAsync({ base64: true, quality: 0.65 })
        : await ImagePicker.launchImageLibraryAsync({ base64: true, quality: 0.65 });
      if (!res.canceled && res.assets[0]) {
        const asset = res.assets[0];
        if (asset.base64) setFrontPhoto(`data:image/jpeg;base64,${asset.base64}`);
        setFallbackPanel('ocr');
      }
    } catch {
      setFallbackPanel('ocr');
    }
  }

  async function handleOcrSubmit() {
    if (!ocrText.trim()) {
      setError('Type or paste the ingredients of the food or dish.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{
        product: ProductRecord;
        healthVerdict: HealthVerdict | null;
        historyItem: HistoryEntry;
      }>('/api/products/ocr-parse', {
        method: 'POST',
        body: {
          ocrText,
          productNameHint: ocrName.trim() || undefined,
          frontImageUrl: frontPhoto,
          mode,
          condition: mode === 'health' ? activeCondition : undefined,
          language,
        },
      });
      openProductResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read ingredients.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={styles.cameraStage}>
        {Platform.OS !== 'web' ? (
          permission?.granted ? (
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              enableTorch={torchOn}
              barcodeScannerSettings={{
                barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'qr', 'code128'],
              }}
              onBarcodeScanned={(ev) => {
                if (scanLockRef.current) return;
                scanLockRef.current = true;
                void handleBarcode(ev.data);
              }}
            />
          ) : (
            <View style={styles.permCenter}>
              <Ionicons name="camera" size={44} color={theme.white} />
              <Text style={styles.permText}>{t.scanHint}</Text>
              <Pressable
                onPress={requestPermission}
                style={[styles.permBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={styles.permBtnText}>Allow Camera</Text>
              </Pressable>
            </View>
          )
        ) : (
          <View style={styles.permCenter}>
            <Ionicons name="barcode-outline" size={48} color={theme.white} />
            <Text style={styles.permText}>{t.scanHint}</Text>
          </View>
        )}

        <View style={styles.topOverlay}>
          <Pressable onPress={() => navigate('Home')} style={styles.roundCtrl}>
            <Ionicons name="close" size={24} color={theme.white} />
          </Pressable>

          <Pressable
            onPress={() => setTorchOn((v) => !v)}
            style={[styles.flashBtn, torchOn && { backgroundColor: theme.primary }]}
          >
            <Ionicons name={torchOn ? 'flash' : 'flash-outline'} size={20} color={theme.white} />
            <Text style={styles.flashText}>{t.flash}</Text>
          </Pressable>
        </View>

        {Platform.OS !== 'web' && permission?.granted ? (
          <View style={[styles.reticle, { borderColor: theme.primary }]} pointerEvents="none" />
        ) : null}

        {loading && (
          <View style={styles.loadingPill}>
            <ActivityIndicator color="#FFFFFF" />
            <Text style={{ color: '#FFFFFF', fontFamily: FONTS.semiBold }}>Checking food...</Text>
          </View>
        )}
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.bottomSheet}
        keyboardShouldPersistTaps="handled"
      >
        {error ? (
          <View style={[styles.errBox, { backgroundColor: theme.avoidSoft, borderColor: theme.avoid }]}>
            <Text style={[styles.errText, { color: theme.text }]}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.fallbackRow}>
          <Pressable
            onPress={() => setFallbackPanel(fallbackPanel === 'type' ? 'none' : 'type')}
            style={[
              styles.smallBtn,
              {
                backgroundColor: fallbackPanel === 'type' ? theme.primarySoft : theme.card,
                borderColor: fallbackPanel === 'type' ? theme.primary : theme.border,
              },
            ]}
          >
            <Ionicons name="search-outline" size={18} color={theme.primary} />
            <Text style={[styles.smallBtnText, { color: theme.text }]}>{t.typeFoodName}</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              if (fallbackPanel === 'ocr') setFallbackPanel('none');
              else void handleCaptureIngredientsPhoto();
            }}
            style={[
              styles.smallBtn,
              {
                backgroundColor: fallbackPanel === 'ocr' ? theme.primarySoft : theme.card,
                borderColor: fallbackPanel === 'ocr' ? theme.primary : theme.border,
              },
            ]}
          >
            <Ionicons name="camera-outline" size={18} color={theme.primary} />
            <Text style={[styles.smallBtnText, { color: theme.text }]}>{t.readIngredientsPhoto}</Text>
          </Pressable>
        </View>

        {fallbackPanel === 'type' && (
          <View style={[styles.panel, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.inputRow}>
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Samosa, Biscuits, Biryani, Maggi..."
                placeholderTextColor={theme.textSecondary}
                onSubmitEditing={handleNameSearch}
                style={[styles.input, { flex: 1, backgroundColor: theme.background, borderColor: theme.border, color: theme.text }]}
              />
              <Pressable
                onPress={handleNameSearch}
                style={[styles.goBtn, { backgroundColor: theme.primary }]}
              >
                <Ionicons name="search" size={20} color={theme.white} />
              </Pressable>
            </View>
            {searchResults.map((p) => (
              <Pressable
                key={p.id}
                onPress={() => void handleSelectProduct(p)}
                style={[styles.resultItem, { backgroundColor: theme.background, borderColor: theme.border }]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.resultName, { color: theme.text }]}>{p.name}</Text>
                  <Text style={{ fontSize: 13, color: theme.textSecondary }}>{p.brand}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={theme.primary} />
              </Pressable>
            ))}
          </View>
        )}

        {fallbackPanel === 'ocr' && (
          <View style={[styles.panel, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <TextInput
              value={ocrName}
              onChangeText={setOcrName}
              placeholder="Food or dish name (e.g. Haldiram Bhujia)"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { backgroundColor: theme.background, borderColor: theme.border, color: theme.text }]}
            />
            <TextInput
              value={ocrText}
              onChangeText={setOcrText}
              placeholder="Ingredients list..."
              placeholderTextColor={theme.textSecondary}
              multiline
              numberOfLines={4}
              style={[styles.textArea, { backgroundColor: theme.background, borderColor: theme.border, color: theme.text }]}
            />
            <Pressable
              onPress={() => void handleOcrSubmit()}
              style={[styles.ocrBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={{ color: theme.white, fontSize: 16, fontFamily: FONTS.heading }}>
                {t.continueBtn}
              </Text>
            </Pressable>
          </View>
        )}

        <Text style={[styles.quickLabel, { color: theme.textSecondary }]}>POPULAR FOODS & DISHES</Text>
        <View style={styles.sampleWrap}>
          {INDIA_SAMPLES.map((s) => (
            <Pressable
              key={s.code}
              onPress={() => void handleBarcode(s.code)}
              style={[styles.sampleChip, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <Text style={[styles.sampleText, { color: theme.text }]}>🍽️ {s.name}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  cameraStage: {
    height: 250,
    backgroundColor: '#111827',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  permCenter: { alignItems: 'center', gap: 10, padding: 20 },
  permText: { color: '#FFFFFF', fontSize: 16, fontFamily: FONTS.semiBold, textAlign: 'center' },
  permBtn: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: RADII.pill },
  permBtnText: { color: '#FFFFFF', fontSize: 16, fontFamily: FONTS.heading },
  topOverlay: {
    position: 'absolute',
    top: 14,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roundCtrl: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flashBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  flashText: { color: '#FFFFFF', fontSize: 14, fontFamily: FONTS.semiBold },
  reticle: {
    position: 'absolute',
    width: 220,
    height: 110,
    borderWidth: 2.5,
    borderRadius: 16,
  },
  loadingPill: {
    position: 'absolute',
    bottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(17,24,39,0.85)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADII.pill,
  },
  bottomSheet: {
    padding: 18,
    gap: 14,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  errBox: { borderRadius: RADII.md, borderWidth: 1, padding: 12 },
  errText: { fontSize: 15, fontFamily: FONTS.bodySemiBold },
  fallbackRow: { flexDirection: 'row', gap: 10 },
  smallBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  smallBtnText: { fontSize: 14, fontFamily: FONTS.semiBold },
  panel: { borderRadius: RADII.md, borderWidth: 1, padding: 14, gap: 10 },
  inputRow: { flexDirection: 'row', gap: 8 },
  input: {
    height: 48,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 16,
    fontFamily: FONTS.body,
  },
  goBtn: { width: 48, height: 48, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
  textArea: {
    minHeight: 96,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: 12,
    fontSize: 15,
    fontFamily: FONTS.body,
    textAlignVertical: 'top',
  },
  ocrBtn: { height: 50, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: RADII.sm,
    borderWidth: 1,
  },
  resultName: { fontSize: 16, fontFamily: FONTS.semiBold },
  quickLabel: { fontSize: 12, fontFamily: FONTS.bodySemiBold, letterSpacing: 0.7 },
  sampleWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sampleChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  sampleText: { fontSize: 15, fontFamily: FONTS.semiBold },
});
