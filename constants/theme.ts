import { Platform } from 'react-native';

const tintColorLight = '#ea580c';
const tintColorDark = '#fb923c';

export const Colors = {
  light: {
    text: '#3a1d06',
    background: '#fff7ed',
    tint: tintColorLight,
    icon: '#9a5a2e',
    tabIconDefault: '#9a5a2e',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#fff4e8',
    background: '#050505',
    tint: tintColorDark,
    icon: '#d6a37a',
    tabIconDefault: '#d6a37a',
    tabIconSelected: tintColorDark,
  },
};

export type UtilityPalette = {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  accent: string;
  accentSoft: string;
  success: string;
  warning: string;
  danger: string;
  orbA: string;
  orbB: string;
  shadow: string;
};

export const UtilityThemes: Record<'light' | 'dark', UtilityPalette> = {
  light: {
    background: '#fff4e8',
    surface: '#fffaf5',
    surfaceAlt: '#fff1df',
    border: '#f2caa6',
    text: '#3a1d06',
    textMuted: '#9a5a2e',
    textSubtle: '#b6784d',
    accent: '#ea580c',
    accentSoft: 'rgba(234, 88, 12, 0.14)',
    success: '#059669',
    warning: '#f59e0b',
    danger: '#dc2626',
    orbA: 'rgba(234, 88, 12, 0.16)',
    orbB: 'rgba(251, 146, 60, 0.14)',
    shadow: '#c89a73',
  },
  dark: {
    background: '#050505',
    surface: '#111111',
    surfaceAlt: '#1a1a1a',
    border: '#3d2a1a',
    text: '#fff4e8',
    textMuted: '#d6a37a',
    textSubtle: '#c08a63',
    accent: '#fb923c',
    accentSoft: 'rgba(251, 146, 60, 0.2)',
    success: '#34d399',
    warning: '#f59e0b',
    danger: '#fb7185',
    orbA: 'rgba(251, 146, 60, 0.2)',
    orbB: 'rgba(234, 88, 12, 0.16)',
    shadow: '#000000',
  },
};

export function resolveUtilityTheme(
  colorScheme?: 'light' | 'dark' | null
): UtilityPalette {
  return colorScheme === 'light' ? UtilityThemes.light : UtilityThemes.dark;
}

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
