import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { I18nService } from '../../../core/i18n/i18n.service';
import { ThemeService } from '../../../core/theme/theme.service';
import type { ThemePreference } from '../../../interfaces/core/theme';
import type { SwitcherOptions } from '../../../interfaces/shared/switcher-option';
import type { IconName } from '../icon/icon-index';
import { Switcher } from '../switcher/switcher';

export const THEME_ICONS: Record<ThemePreference, IconName> = { system: 'monitor', light: 'sun', dark: 'moon' };

@Component({
  selector: 'app-theme-switcher',
  imports: [Switcher],
  template: `
    <app-switcher
      [options]="options()"
      [value]="theme.preference()"
      [label]="label()"
      (valueChange)="theme.use($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeSwitcher {
  private readonly i18n = inject(I18nService);
  protected readonly theme = inject(ThemeService);

  protected readonly label = computed(() => this.i18n.t('theme.label'));
  protected readonly options = computed<SwitcherOptions<ThemePreference>>(() => [
    { value: 'system', label: this.i18n.t('theme.system'), icon: THEME_ICONS.system },
    { value: 'light', label: this.i18n.t('theme.light'), icon: THEME_ICONS.light },
    { value: 'dark', label: this.i18n.t('theme.dark'), icon: THEME_ICONS.dark },
  ]);
}
