import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { SupportedLanguage, VoiceSpeed } from '../types/models';

const BCP47_LOCALE: Record<SupportedLanguage, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
  gu: 'gu-IN',
  bn: 'bn-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  pa: 'pa-IN',
  or: 'or-IN',
  ur: 'ur-IN',
};

export function stopSpeaking(): void {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    } else {
      Speech.stop();
    }
  } catch {
    // Ignore
  }
}

export function speakText(
  text: string,
  language: SupportedLanguage,
  onDone?: () => void,
  speed: VoiceSpeed = 'normal'
): void {
  stopSpeaking();
  const locale = BCP47_LOCALE[language] ?? 'en-IN';
  const rate = speed === 'slow' ? 0.68 : 0.95;

  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = locale;
      utter.rate = rate;
      if (onDone) {
        utter.onend = onDone;
        utter.onerror = onDone;
      }
      window.speechSynthesis.speak(utter);
      return;
    }

    Speech.speak(text, {
      language: locale,
      rate,
      onDone,
      onStopped: onDone,
      onError: onDone,
    });
  } catch {
    onDone?.();
  }
}
