import { NativeModules, Platform } from 'react-native';
import { create } from 'zustand';
import {
  isTutorialSeenLocally,
  loadPreferredLanguageLocally,
  markTutorialSeenLocally,
  savePreferredLanguageLocally,
} from '../services/offlineCache';
import { HealthVerdict, HistoryEntry, ProductRecord, SupportedLanguage, VoiceSpeed } from '../types/models';

export type AppScreen =
  | 'Home'
  | 'Scanner'
  | 'Result'
  | 'Health'
  | 'History'
  | 'Profile'
  | 'Settings'
  | 'Help'
  | 'Privacy';

export type ScanMode = 'normal' | 'health';

const SUPPORTED_LANG_CODES: SupportedLanguage[] = [
  'en', 'hi', 'mr', 'gu', 'bn', 'ta', 'te', 'kn', 'ml', 'pa', 'or', 'ur',
];

function detectDeviceLanguage(): SupportedLanguage {
  let rawLocale = 'en';
  try {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined') {
      rawLocale = navigator.language || (navigator.languages && navigator.languages[0]) || 'en';
    } else if (Platform.OS === 'ios') {
      rawLocale =
        NativeModules.SettingsManager?.settings?.AppleLocale ||
        NativeModules.SettingsManager?.settings?.AppleLanguages?.[0] ||
        'en';
    } else {
      rawLocale = NativeModules.I18nManager?.localeIdentifier || 'en';
    }
  } catch {
    rawLocale = 'en';
  }

  const base = rawLocale.toLowerCase().split(/[-_]/)[0] as SupportedLanguage;
  if (SUPPORTED_LANG_CODES.includes(base)) {
    return base;
  }

  // Fallback for Indian devices without a specific regional script tag
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (/kolkata|calcutta/i.test(tz) && rawLocale.toLowerCase().startsWith('hi')) {
      return 'hi';
    }
  } catch {
    // Ignore
  }
  return 'en';
}

interface AppState {
  currentScreen: AppScreen;
  mode: ScanMode;
  language: SupportedLanguage;
  voiceSpeed: VoiceSpeed;
  tutorialVisible: boolean;
  activeProduct: ProductRecord | null;
  activeHealthVerdict: HealthVerdict | null;
  activeHistoryItem: HistoryEntry | null;
  initLocalPreferences: () => Promise<void>;
  setLanguage: (lang: SupportedLanguage) => void;
  setVoiceSpeed: (speed: VoiceSpeed) => void;
  setTutorialVisible: (visible: boolean) => void;
  dismissTutorial: () => Promise<void>;
  navigate: (screen: AppScreen) => void;
  setMode: (mode: ScanMode) => void;
  openProductResult: (payload: {
    product: ProductRecord;
    healthVerdict: HealthVerdict | null;
    historyItem: HistoryEntry | null;
  }) => void;
  updateActiveProductFrontImage: (imageDataUrl: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentScreen: 'Home',
  mode: 'normal',
  language: 'en',
  voiceSpeed: 'normal',
  tutorialVisible: false,
  activeProduct: null,
  activeHealthVerdict: null,
  activeHistoryItem: null,

  initLocalPreferences: async () => {
    const [savedLang, seen] = await Promise.all([
      loadPreferredLanguageLocally(),
      isTutorialSeenLocally(),
    ]);
    const resolved = savedLang ?? detectDeviceLanguage();
    if (!savedLang) {
      void savePreferredLanguageLocally(resolved);
    }
    set({
      language: resolved,
      tutorialVisible: !seen,
    });
  },

  setLanguage: (language) => {
    set({ language });
    void savePreferredLanguageLocally(language);
  },

  setVoiceSpeed: (voiceSpeed) => set({ voiceSpeed }),
  setTutorialVisible: (tutorialVisible) => set({ tutorialVisible }),

  dismissTutorial: async () => {
    set({ tutorialVisible: false });
    await markTutorialSeenLocally();
  },

  navigate: (currentScreen) => set({ currentScreen }),
  setMode: (mode) => set({ mode }),

  openProductResult: ({ product, healthVerdict, historyItem }) =>
    set({
      activeProduct: product,
      activeHealthVerdict: healthVerdict,
      activeHistoryItem: historyItem,
      currentScreen: 'Result',
    }),

  updateActiveProductFrontImage: (imageDataUrl) => {
    const cur = get().activeProduct;
    if (!cur) return;
    set({
      activeProduct: { ...cur, frontImageUrl: imageDataUrl },
    });
  },
}));
