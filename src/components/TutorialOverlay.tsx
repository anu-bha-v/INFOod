import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { getT } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { useTheme } from '../theme/ThemeContext';
import { FONTS, RADII } from '../theme/tokens';
import { PacketScanIcon } from './PacketScanIcon';

export function TutorialOverlay() {
  const { theme } = useTheme();
  const visible = useAppStore((s) => s.tutorialVisible);
  const dismissTutorial = useAppStore((s) => s.dismissTutorial);
  const language = useAppStore((s) => s.language);
  const t = getT(language);
  const [step, setStep] = useState(0);

  if (!visible) return null;

  const slides = [
    {
      emoji: null,
      title: t.tut1Title,
      body: t.tut1Body,
      bg: theme.primarySoft,
    },
    {
      emoji: '📸',
      title: t.tut2Title,
      body: t.tut2Body,
      bg: theme.carefulSoft,
    },
    {
      emoji: '😊 😐 😟',
      title: t.tut3Title,
      body: t.tut3Body,
      bg: theme.goodSoft,
    },
  ];

  const cur = slides[step];
  const isLast = step === slides.length - 1;

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: theme.background, borderColor: theme.border }]}>
          <Pressable onPress={() => void dismissTutorial()} style={styles.skipBtn}>
            <Text style={[styles.skipText, { color: theme.textSecondary }]}>{t.tutorialSkip}</Text>
          </Pressable>

          <View style={[styles.illustration, { backgroundColor: cur.bg }]}>
            {cur.emoji ? (
              <Text style={styles.bigEmoji}>{cur.emoji}</Text>
            ) : (
              <View style={[styles.packetDemo, { backgroundColor: theme.primary }]}>
                <PacketScanIcon size={54} color={theme.white} innerColor={theme.primary} />
              </View>
            )}
          </View>

          <Text style={[styles.title, { color: theme.text }]}>{cur.title}</Text>
          <Text style={[styles.body, { color: theme.textSecondary }]}>{cur.body}</Text>

          {/* Dots */}
          <View style={styles.dots}>
            {slides.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    backgroundColor: i === step ? theme.primary : theme.border,
                    width: i === step ? 24 : 10,
                  },
                ]}
              />
            ))}
          </View>

          <Pressable
            onPress={() => {
              if (isLast) {
                void dismissTutorial();
              } else {
                setStep((s) => s + 1);
              }
            }}
            style={[styles.nextBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.nextText}>{isLast ? t.tutorialDone : t.tutorialNext}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(43, 43, 43, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 22,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 24,
    gap: 16,
    alignItems: 'center',
  },
  skipBtn: {
    alignSelf: 'flex-end',
    padding: 6,
  },
  skipText: {
    fontSize: 16,
    fontFamily: FONTS.bodySemiBold,
  },
  illustration: {
    width: 164,
    height: 164,
    borderRadius: 82,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  packetDemo: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigEmoji: {
    fontSize: 32,
    textAlign: 'center',
  },
  title: {
    fontSize: 22,
    fontFamily: FONTS.heading,
    textAlign: 'center',
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: FONTS.body,
    textAlign: 'center',
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 4,
  },
  dot: {
    height: 10,
    borderRadius: 5,
  },
  nextBtn: {
    width: '100%',
    height: 54,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: FONTS.heading,
  },
});
