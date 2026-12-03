import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize, Observable } from 'rxjs';

import { APP_CONFIG } from '../../core/config/app-config';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { emailValidators, optionalDisplayNameValidators, passwordValidators } from '../../domain/user/account-rules';
import { SessionService } from '../../domain/user/data-access/session.service';
import { GoogleSignIn } from '../../domain/user/ui/google-sign-in/google-sign-in';
import type { CurrentUser } from '../../interfaces/domain/user';
import { DinoLoader } from '../../shared/ui/dino-loader/dino-loader';
import { SchemaForm } from '../../shared/ui/schema-form/schema-form';
import { LOGIN_FORM, SIGNUP_FORM } from './auth.schema';

type AuthMode = 'login' | 'signup';

const safeReturnUrl = (url: string | undefined): string =>
  url?.startsWith('/') && !url.startsWith('//') && !/^\/login(?:[/?#]|$)/.test(url) ? url : '/';

@Component({
  selector: 'app-auth',
  imports: [DinoLoader, GoogleSignIn, RouterLink, SchemaForm, TranslatePipe],
  templateUrl: './auth.html',
  styleUrl: './auth.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Auth {
  readonly mode = input<string>();
  readonly returnUrl = input<string>();

  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly form = inject(NonNullableFormBuilder);
  private readonly destroy = takeUntilDestroyed();

  protected readonly googleEnabled = Boolean(inject(APP_CONFIG).googleClientId);
  protected readonly currentMode = computed<AuthMode>(() => (this.mode() === 'signup' ? 'signup' : 'login'));
  protected readonly loginSchema = LOGIN_FORM;
  protected readonly signupSchema = SIGNUP_FORM;
  protected readonly pending = signal(false);
  protected readonly googlePending = signal(false);

  protected readonly loginForm = this.form.group({
    email: ['', emailValidators],
    password: ['', Validators.required],
  });
  protected readonly signupForm = this.form.group({
    email: ['', emailValidators],
    displayName: ['', optionalDisplayNameValidators],
    password: ['', passwordValidators],
  });

  constructor() {
    effect(() => {
      if (this.session.user()) {
        untracked(() => void this.router.navigateByUrl(safeReturnUrl(this.returnUrl()), { replaceUrl: true }));
      }
    });
  }

  protected logIn(): void {
    this.submit(() => this.session.login({ loginType: 'password', ...this.loginForm.getRawValue() }));
  }

  protected signUp(): void {
    this.submit(() => this.session.register(this.signupForm.getRawValue()));
  }

  protected google(credential: string): void {
    if (this.pending()) {
      return;
    }

    this.googlePending.set(true);
    this.submit(() =>
      this.session.login({ loginType: 'google', credential }).pipe(finalize(() => this.googlePending.set(false))),
    );
  }

  private submit(request: () => Observable<CurrentUser>): void {
    if (this.pending()) {
      return;
    }

    this.pending.set(true);
    request()
      .pipe(
        finalize(() => this.pending.set(false)),
        this.destroy,
      )
      .subscribe({ error: () => undefined });
  }
}
