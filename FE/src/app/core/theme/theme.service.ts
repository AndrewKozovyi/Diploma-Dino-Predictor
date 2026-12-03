import { computed, DOCUMENT, effect, inject, Injectable, signal } from '@angular/core';

import type { Theme, ThemePreference } from '../../interfaces/core/theme';

const STORAGE_KEY = 'theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';
const THEME_COLORS: Record<Theme, string> = { light: '#f3f6f0', dark: '#151719' };

const readPreference = (): ThemePreference => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    return 'system';
  }
};

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly preferenceState = signal<ThemePreference>(readPreference());
  private readonly systemDark = signal(matchMedia(DARK_QUERY).matches);

  readonly preference = this.preferenceState.asReadonly();
  readonly theme = computed<Theme>(() => {
    const preference = this.preferenceState();

    return preference === 'system' ? (this.systemDark() ? 'dark' : 'light') : preference;
  });

  constructor() {
    matchMedia(DARK_QUERY).addEventListener('change', (event) => this.systemDark.set(event.matches));

    effect(() => {
      const theme = this.theme();

      this.document.documentElement.dataset['theme'] = theme;
      this.document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
    });
  }

  use(preference: ThemePreference): void {
    this.preferenceState.set(preference);

    try {
      if (preference === 'system') {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, preference);
      }
    } catch {
      return;
    }
  }
}
