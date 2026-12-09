export interface ThemePalette {
  mode: 'light';
  background: string;
  card: string;
  primary: string;
  primaryDark: string;
  primarySoft: string;
  accent: string;
  accentSoft: string;
  text: string;
  textSecondary: string;
  border: string;
  good: string;
  goodSoft: string;
  careful: string;
  carefulSoft: string;
  avoid: string;
  avoidSoft: string;
  white: string;
  shadow: string;
}

export const NORMAL_THEME: ThemePalette = {
  mode: 'light',
  background: '#FFFFFF',
  card: '#F3FBF6',
  primary: '#16A34A',
  primaryDark: '#15803D',
  primarySoft: '#DCFCE7',
  accent: '#10B981',
  accentSoft: '#ECFDF5',
  text: '#111827',
  textSecondary: '#4B5563',
  border: '#D1FAE5',
  good: '#22C55E',
  goodSoft: '#ECFDF3',
  careful: '#F5B83D',
  carefulSoft: '#FEF9E7',
  avoid: '#EF4444',
  avoidSoft: '#FEF2F2',
  white: '#FFFFFF',
  shadow: '#0F172A',
};

export const HEALTH_THEME: ThemePalette = {
  ...NORMAL_THEME,
  card: '#FFF5F5',
  primary: '#E53935',
  primaryDark: '#C62828',
  primarySoft: '#FFEBEE',
  accent: '#F87171',
  accentSoft: '#FEF2F2',
  border: '#FECACA',
};

export const THEME = NORMAL_THEME;

export const SPACING = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
} as const;

export const RADII = {
  sm: 12,
  md: 18,
  lg: 24,
  pill: 999,
} as const;

export const FONTS = {
  heading: 'Poppins_700Bold',
  semiBold: 'Poppins_600SemiBold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
} as const;
