export type ThemePreference = 'system' | 'light' | 'dark';

export type Theme = Exclude<ThemePreference, 'system'>;
