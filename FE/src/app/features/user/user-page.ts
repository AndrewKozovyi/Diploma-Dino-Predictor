import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { of, switchMap } from 'rxjs';

import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { NotificationService } from '../../core/notifications/notification.service';
import { PredictionsService } from '../../domain/prediction/data-access/predictions.service';
import { PredictionHistory } from '../../domain/prediction/ui/prediction-history/prediction-history';
import { PredictionResult } from '../../domain/prediction/ui/prediction-result/prediction-result';
import { AccountService } from '../../domain/user/data-access/account.service';
import { SessionService } from '../../domain/user/data-access/session.service';
import { Avatar } from '../../shared/ui/avatar/avatar';
import { DialogService } from '../../shared/ui/dialog/dialog.service';
import { DinoLoader } from '../../shared/ui/dino-loader/dino-loader';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { ThemeSwitcher } from '../../shared/ui/theme-switcher/theme-switcher';
import { DeleteAccountDialog } from './components/delete-account-dialog/delete-account-dialog';
import { ProfileEditor } from './components/profile-editor/profile-editor';

@Component({
  selector: 'app-user-page',
  imports: [
    Avatar,
    DinoLoader,
    EmptyState,
    PredictionHistory,
    PredictionResult,
    ProfileEditor,
    ThemeSwitcher,
    TranslatePipe,
  ],
  templateUrl: './user-page.html',
  styleUrl: './user-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserPage {
  readonly id = input.required<string>();

  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);
  private readonly account = inject(AccountService);
  private readonly predictions = inject(PredictionsService);
  private readonly dialog = inject(DialogService);
  private readonly notifications = inject(NotificationService);
  protected readonly session = inject(SessionService);

  protected readonly own = computed(() => this.session.user()?.id === this.id());

  protected readonly profile = rxResource({
    params: () => (this.own() ? undefined : this.id()),
    stream: ({ params }) => this.account.getById(params),
  });

  protected readonly latest = rxResource({
    params: () => ({ id: this.id(), language: this.i18n.language() }),
    stream: ({ params }) =>
      this.predictions
        .getAll({ userId: params.id, top: 1 })
        .pipe(switchMap(({ items }) => (items[0] ? this.predictions.getById(items[0].id) : of(null)))),
  });

  protected logOut(): void {
    this.session.logout().subscribe({
      complete: () => void this.router.navigateByUrl('/'),
      error: () => void this.router.navigateByUrl('/'),
    });
  }

  protected deleteAccount(): void {
    this.dialog.open<boolean, unknown, DeleteAccountDialog>(DeleteAccountDialog).closed.subscribe((deleted) => {
      if (deleted) {
        this.notifications.success(this.i18n.t('user.deleted'));
        void this.router.navigateByUrl('/').then(() => this.session.set(null));
      }
    });
  }
}
