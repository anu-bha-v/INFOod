import AsyncStorage from '@react-native-async-storage/async-storage';
import { HistoryEntry, IngredientDetail, ProductRecord, SupportedLanguage } from '../types/models';

const HISTORY_CACHE_KEY = 'infood_offline_history_v2';
const LANG_CACHE_KEY = 'infood_lang_v2';
const TUTORIAL_SEEN_KEY = 'infood_tutorial_seen_v2';
const INGREDIENT_CACHE_PREFIX = 'infood_ing_v2_';
const PRODUCT_CACHE_PREFIX = 'infood_prod_v2_';

export async function savePreferredLanguageLocally(lang: SupportedLanguage): Promise<void> {
  try {
    await AsyncStorage.setItem(LANG_CACHE_KEY, lang);
  } catch {
    // Ignore
  }
}

export async function loadPreferredLanguageLocally(): Promise<SupportedLanguage | null> {
  try {
    const val = await AsyncStorage.getItem(LANG_CACHE_KEY);
    return val as SupportedLanguage | null;
  } catch {
    return null;
  }
}

export async function markTutorialSeenLocally(): Promise<void> {
  try {
    await AsyncStorage.setItem(TUTORIAL_SEEN_KEY, '1');
  } catch {
    // Ignore
  }
}

export async function isTutorialSeenLocally(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(TUTORIAL_SEEN_KEY)) === '1';
  } catch {
    return false;
  }
}

export async function saveOfflineHistory(items: HistoryEntry[]): Promise<void> {
  try {
    await AsyncStorage.setItem(HISTORY_CACHE_KEY, JSON.stringify(items.slice(0, 60)));
  } catch {
    // Ignore
  }
}

export async function loadOfflineHistory(): Promise<HistoryEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_CACHE_KEY);
    return raw ? (JSON.parse(raw) as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export async function cacheProductLocally(product: ProductRecord): Promise<void> {
  try {
    if (product.barcode) {
      await AsyncStorage.setItem(
        `${PRODUCT_CACHE_PREFIX}${product.barcode}_${product.language}`,
        JSON.stringify(product)
      );
    }
  } catch {
    // Ignore
  }
}

export async function getLocalCachedProduct(
  barcode: string,
  language: SupportedLanguage
): Promise<ProductRecord | null> {
  try {
    const raw = await AsyncStorage.getItem(`${PRODUCT_CACHE_PREFIX}${barcode}_${language}`);
    return raw ? (JSON.parse(raw) as ProductRecord) : null;
  } catch {
    return null;
  }
}

export async function cacheIngredientLocally(detail: IngredientDetail): Promise<void> {
  try {
    await AsyncStorage.setItem(
      `${INGREDIENT_CACHE_PREFIX}${detail.normalizedName}_${detail.language}`,
      JSON.stringify(detail)
    );
  } catch {
    // Ignore
  }
}

export async function getLocalCachedIngredient(
  normalizedName: string,
  language: SupportedLanguage
): Promise<IngredientDetail | null> {
  try {
    const raw = await AsyncStorage.getItem(`${INGREDIENT_CACHE_PREFIX}${normalizedName}_${language}`);
    return raw ? (JSON.parse(raw) as IngredientDetail) : null;
  } catch {
    return null;
  }
}
