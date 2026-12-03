import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';

import { ThemeService } from '../../../core/theme/theme.service';

@Component({
  selector: 'app-logo',
  template: `<img [src]="src()" alt="" [width]="size()" [height]="size()" />`,
  styles: ':host { display: inline-flex; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Logo {
  readonly size = input.required<number>();

  private readonly theme = inject(ThemeService);
  protected readonly src = computed(() =>
    this.theme.theme() === 'dark' ? 'logo-hatch-scan-animated-dark.svg' : 'logo-hatch-scan-animated.svg',
  );
}
