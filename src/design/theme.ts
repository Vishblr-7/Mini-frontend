export const theme = {
  colors: {
    primary: {
      DEFAULT: '#2563EB',
      50: '#EFF6FF',
      100: '#DBEAFE',
      200: '#BFDBFE',
      300: '#93C5FD',
      400: '#60A5FA',
      500: '#3B82F6',
      600: '#2563EB', // Main primary color
      700: '#1D4ED8',
      800: '#1E40AF',
      900: '#1E3A8A',
    },
    accent2: {
      DEFAULT: '#06B6D4',
      50: '#ECFEFF',
      100: '#CFFAFE',
      200: '#A5F3FC',
      300: '#67E8F9',
      400: '#22D3EE',
      500: '#06B6D4', // Main accent2 color
      600: '#0891B2',
      700: '#0E7490',
      800: '#155E75',
      900: '#164E63',
    },
    neutral: {
      bg: '#F7F8FA',
      card: '#FFFFFF',
      text: {
        primary: '#111827',
        secondary: '#6B7280',
      },
    },
  },

  radii: {
    small: '6px',
    base: '12px',
    large: '20px',
  },

  shadows: {
    soft: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    card: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lifted: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  },

  spacing: {
    0: '0',
    1: '0.25rem',
    2: '0.5rem',
    3: '0.75rem',
    4: '1rem',
    5: '1.25rem',
    6: '1.5rem',
    8: '2rem',
    10: '2.5rem',
    12: '3rem',
    16: '4rem',
    20: '5rem',
    24: '6rem',
    32: '8rem',
    40: '10rem',
    48: '12rem',
    56: '14rem',
    64: '16rem',
  },

  container: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },

  fonts: {
    heading: [
      'Poppins',
      'system-ui',
      '-apple-system',
      'BlinkMacSystemFont',
      'Segoe UI',
      'Roboto',
      'sans-serif',
    ],
    body: [
      'Inter',
      'system-ui',
      '-apple-system',
      'BlinkMacSystemFont',
      'Segoe UI',
      'Roboto',
      'sans-serif',
    ],
  },
} as const;

// Type helpers
export type ThemeColors = typeof theme.colors;
export type ThemeRadii = typeof theme.radii;
export type ThemeShadows = typeof theme.shadows;
export type ThemeSpacing = typeof theme.spacing;
export type ThemeContainer = typeof theme.container;
export type ThemeFonts = typeof theme.fonts;

// Utility to extract color values
export const getColor = (path: string): string => {
  return path.split('.').reduce((obj: any, key: string) => obj?.[key], theme.colors) as string;
};