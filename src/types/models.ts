export type SupportedLanguage =
  | 'en'
  | 'hi'
  | 'mr'
  | 'gu'
  | 'bn'
  | 'ta'
  | 'te'
  | 'kn'
  | 'ml'
  | 'pa'
  | 'or'
  | 'ur';

export type PackagingType =
  | 'chips_pouch'
  | 'biscuit_pack'
  | 'noodle_pack'
  | 'bottle'
  | 'can'
  | 'carton'
  | 'jar'
  | 'dish';

export type SignalLevel = 'good' | 'okay' | 'avoid';
export type NutrientBand = 'low' | 'medium' | 'high';

export type VoiceSpeed = 'slow' | 'normal';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  age: number | null;
  allergies: string[];
  preferredLanguage: SupportedLanguage;
  voiceSpeed: VoiceSpeed;
  healthConditions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ParsedIngredient {
  name: string;
  localName?: string;
  normalizedName: string;
  rawText: string;
  iconEmoji: string;
  plainSummary: string;
  advantages: string[];
  disadvantages: string[];
  percentage: string | null;
  isAllergen: boolean;
  allergenTag: string | null;
  isAdditive: boolean;
  isGrain: boolean;
  grainType: string | null;
  signal: SignalLevel;
  priorityHighlight: boolean;
}

export interface SimpleNutritionBars {
  sugar_g: number;
  sugarLevel: NutrientBand;
  salt_g: number;
  saltLevel: NutrientBand;
  fat_g: number;
  fatLevel: NutrientBand;
}

export interface HealthyAlternative {
  name: string;
  emoji: string;
  reason: string;
}

export interface ProductRecord {
  id: string;
  barcode: string | null;
  name: string;
  brand: string;
  packagingType: PackagingType;
  frontImageUrl: string | null;
  brandColors: [string, string];
  isVeg: boolean | null;
  ingredientsText: string;
  ingredients: ParsedIngredient[];
  grainsAndCereals: Array<{
    grain: string;
    matchedIngredient: string;
    iconEmoji: string;
    wholeGrain: boolean;
    note: string;
  }>;
  healthyAlternatives: HealthyAlternative[];
  healthScore: number;
  signal: SignalLevel;
  oneLineVerdict: string;
  beCarefulSummary: string | null;
  nutritionPer100g: SimpleNutritionBars;
  language: SupportedLanguage;
  source: 'open_food_facts' | 'web_dish' | 'ocr_llm' | 'manual_llm' | 'india_seed';
  cachedAt: string;
}

export interface IngredientRegion {
  name: string;
  lat: number;
  lng: number;
  note: string;
}

export interface ProcessStep {
  stepNumber: number;
  title: string;
  description: string;
  duration: string;
}

export interface IngredientDetail {
  name: string;
  localName: string;
  normalizedName: string;
  language: SupportedLanguage;
  iconEmoji: string;
  signal: SignalLevel;
  overview: string;
  advantages: string[];
  disadvantages: string[];
  source: {
    originType: 'crop' | 'plant' | 'animal' | 'mineral' | 'lab';
    rawMaterial: string;
    regions: IngredientRegion[];
  };
  process: {
    totalTime: string;
    steps: ProcessStep[];
  };
  disclaimer: string;
}

export interface HealthVerdict {
  verdict: 'Good for you' | 'Careful' | 'Avoid';
  signal: SignalLevel;
  condition: string;
  reason: string;
  disclaimer: string;
}

export interface HealthGuidance {
  condition: string;
  language: SupportedLanguage;
  eatThis: Array<{ name: string; reason: string; emoji: string }>;
  avoidThis: Array<{ name: string; reason: string; emoji: string }>;
  disclaimer: string;
}

export interface HistoryEntry {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  frontImageUrl: string | null;
  productSnapshot: ProductRecord;
  mode: 'normal' | 'health';
  healthCondition: string | null;
  healthVerdict: HealthVerdict | null;
  scannedAt: string;
}
