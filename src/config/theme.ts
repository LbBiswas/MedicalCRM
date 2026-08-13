export const themeConfig = {
  storageKey: 'hms-theme',
  defaultTheme: 'light',
  themes: ['light', 'dark', 'system'],
} as const;

export type ThemePreference = (typeof themeConfig.themes)[number];
