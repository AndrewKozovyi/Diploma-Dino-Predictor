import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { APP_CONFIG } from '../../../../core/config/app-config';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { TranslatePipe } from '../../../../core/i18n/translate.pipe';
import { ThemeService } from '../../../../core/theme/theme.service';
import { loadScript } from '../../../../shared/utils/load-script';

const SCRIPT_URL = 'https://accounts.google.com/gsi/client';

@Component({
  selector: 'app-google-sign-in',
  imports: [TranslatePipe],
  templateUrl: './google-sign-in.html',
  styleUrl: './google-sign-in.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GoogleSignIn {
  readonly credential = output<string>();

  private readonly clientId = inject(APP_CONFIG).googleClientId;
  private readonly i18n = inject(I18nService);
  private readonly theme = inject(ThemeService);
  private readonly button = viewChild.required<ElementRef<HTMLElement>>('button');
  private readonly ready = signal(false);
  private destroyed = false;

  protected readonly failed = signal(false);

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));

    afterNextRender(() => {
      loadScript(SCRIPT_URL).then(
        () => {
          window.google?.accounts.id.initialize({
            client_id: this.clientId,
            callback: (response) => {
              if (!this.destroyed) {
                this.credential.emit(response.credential);
              }
            },
          });
          this.ready.set(true);
        },
        () => this.failed.set(true),
      );
    });

    effect(() => {
      const locale = this.i18n.language();
      const theme = this.theme.theme() === 'dark' ? 'filled_black' : 'outline';

      if (this.ready()) {
        this.button().nativeElement.replaceChildren();
        window.google?.accounts.id.renderButton(this.button().nativeElement, {
          type: 'icon',
          theme,
          size: 'large',
          shape: 'circle',
          locale,
        });
      }
    });
  }
}
