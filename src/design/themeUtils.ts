import { theme } from './theme';

type DeepKeys<T> = T extends object
  ? {
      [K in keyof T]: K extends string
        ? T[K] extends object
          ? K | `${K}.${DeepKeys<T[K]>}`
          : K
        : never;
    }[keyof T]
  : never;

type ThemePathString = DeepKeys<typeof theme>;
type ThemePath = ThemePathString | string[];

/**
 * Gets a value from theme using dot notation or array path
 * @example getThemeValue('colors.primary.500')
 * @example getThemeValue(['colors', 'primary', '500'])
 */
export const getThemeValue = <P extends ThemePath>(path: P): unknown => {
  const parts = Array.isArray(path) ? path : path.split('.');
  let result: unknown = theme;
  for (const key of parts) {
    if (result && typeof result === 'object' && key in result) {
      result = (result as Record<string, unknown>)[key];
    } else {
      return undefined;
    }
  }
  return result;
};

/**
 * Combines multiple class names and filters out falsy values
 */
export const cx = (...classes: (string | boolean | undefined | null)[]): string => {
  return classes.filter(Boolean).join(' ');
};

/**
 * Converts pixel values to rem units
 * @example pxToRem(16) => '1rem'
 */
export const pxToRem = (px: number): string => {
  return `${px / 16}rem`;
};

const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

type Breakpoint = keyof typeof breakpoints;

/**
 * Creates responsive styles using min-width breakpoints
 * @example createBreakpoints({ sm: '20px', md: '40px' })
 * => { '@media (min-width: 640px)': { ... }, '@media (min-width: 768px)': { ... } }
 */
export const createBreakpoints = <T extends Record<string, unknown>>(
  styles: Partial<Record<Breakpoint, T>>
): Record<string, T> => {
  return Object.entries(styles).reduce((acc, [key, value]) => {
    const breakpoint = breakpoints[key as Breakpoint];
    if (breakpoint && value !== undefined) {
      acc[`@media (min-width: ${breakpoint})`] = value;
    }
    return acc;
  }, {} as Record<string, T>);
};

/**
 * Generates spacing value based on the theme's spacing scale
 * @example getSpacing(4) => '1rem'
 * @example getSpacing('4') => '1rem'
 */
export const getSpacing = (value: string | number): string => {
  const spacing = theme.spacing[value as keyof typeof theme.spacing];
  return spacing || '0';
};

const isValidColor = (color: unknown): color is string => {
  return typeof color === 'string' && (color.startsWith('#') || color.startsWith('rgb'));
};

/**
 * Creates CSS box shadow with color from theme
 * @example createShadow('soft', 'primary.500')
 */
export const createShadow = (
  shadowType: keyof typeof theme.shadows,
  colorPath?: string
): string => {
  const shadow = theme.shadows[shadowType];
  if (!colorPath) return shadow;

  const color = getThemeValue(['colors', ...colorPath.split('.')]);
  if (!isValidColor(color)) return shadow;
  
  return shadow.replace(/rgb\(0 0 0/g, color);
};

/**
 * Creates a color with opacity from theme
 * @example createAlpha('primary.500', 0.5)
 */
export const createAlpha = (colorPath: string, opacity: number): string => {
  const color = getThemeValue(['colors', ...colorPath.split('.')]);
  if (!isValidColor(color)) return '';

  // Handle hex colors
  if (color.startsWith('#')) {
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }

  // Handle rgb/rgba colors
  if (color.startsWith('rgb')) {
    return color.replace(/[\d.]+\)$/g, `${opacity})`);
  }

  return color;
};

/**
 * Get font stack as CSS string
 * @example getFontStack('heading') => 'Poppins, system-ui, ...'
 */
export const getFontStack = (type: keyof typeof theme.fonts): string => {
  return theme.fonts[type].join(', ');
};

/**
 * Generate a CSS gradient from theme colors
 * @example createGradient('primary.500', 'accent2.500', '45deg')
 */
export const createGradient = (
  fromColor: string,
  toColor: string,
  angle = '90deg'
): string => {
  const from = getThemeValue(['colors', ...fromColor.split('.')]);
  const to = getThemeValue(['colors', ...toColor.split('.')]);
  return `linear-gradient(${angle}, ${from}, ${to})`;
};

/**
 * Create CSS variables from theme values
 * @example createThemeVars('colors.primary')
 * => { '--primary': '#2563EB', '--primary-50': '#EFF6FF', ... }
 */
export const createThemeVars = (
  prefix: string,
  themeSection: Record<string, any>
): Record<string, string> => {
  const vars: Record<string, string> = {};
  
  const process = (obj: Record<string, any>, path: string[] = []) => {
    Object.entries(obj).forEach(([key, value]) => {
      const newPath = [...path, key];
      if (typeof value === 'object') {
        process(value, newPath);
      } else {
        const varName = `--${prefix}-${newPath.join('-')}`.toLowerCase();
        vars[varName] = value;
      }
    });
  };

  process(themeSection);
  return vars;
};

// Export common type utilities
export type ColorScheme = keyof typeof theme.colors;
export type Radius = keyof typeof theme.radii;
export type Shadow = keyof typeof theme.shadows;
export type FontType = keyof typeof theme.fonts;