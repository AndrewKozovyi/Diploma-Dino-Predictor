import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { finalize, Observable } from 'rxjs';

import { I18nService } from '../../../../core/i18n/i18n.service';
import { TranslatePipe } from '../../../../core/i18n/translate.pipe';
import { NotificationService } from '../../../../core/notifications/notification.service';
import { displayNameValidators, emailValidators } from '../../../../domain/user/account-rules';
import { AccountService } from '../../../../domain/user/data-access/account.service';
import type { CurrentUser } from '../../../../interfaces/domain/user';
import { Avatar } from '../../../../shared/ui/avatar/avatar';
import { DialogService } from '../../../../shared/ui/dialog/dialog.service';
import { SchemaForm } from '../../../../shared/ui/schema-form/schema-form';
import { AvatarCropDialog } from '../avatar-crop-dialog/avatar-crop-dialog';
import { PasswordDialog } from '../password-dialog/password-dialog';
import { PROFILE_FORM } from './profile-editor.schema';

const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_AVATAR_BYTES = 10 * 1024 * 1024;

@Component({
  selector: 'app-profile-editor',
  imports: [Avatar, SchemaForm, TranslatePipe],
  templateUrl: './profile-editor.html',
  styleUrl: './profile-editor.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileEditor {
  readonly user = input.required<CurrentUser>();

  private readonly account = inject(AccountService);
  private readonly notifications = inject(NotificationService);
  private readonly i18n = inject(I18nService);
  private readonly dialog = inject(DialogService);
  private readonly destroy = takeUntilDestroyed();

  protected readonly avatarTypes = AVATAR_TYPES.join(',');
  protected readonly schema = PROFILE_FORM;
  protected readonly pending = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    displayName: ['', displayNameValidators],
    email: ['', emailValidators],
  });

  constructor() {
    effect(() => {
      const { displayName, email } = this.user();

      this.form.reset({ displayName, email });
    });
  }

  protected save(): void {
    if (this.form.dirty) {
      this.run(this.account.updateProfile(this.form.getRawValue()), 'user.saved');
    }
  }

  protected pickAvatar(input: HTMLInputElement): void {
    const file = input.files?.[0];
    input.value = '';

    if (!file) {
      return;
    }

    if (!AVATAR_TYPES.includes(file.type)) {
      this.notifications.error(this.i18n.t('fileDrop.unsupportedType', { formats: 'JPEG, PNG, WebP' }));
    } else if (file.size > MAX_AVATAR_BYTES) {
      this.notifications.error(this.i18n.t('fileDrop.tooLarge', { size: MAX_AVATAR_BYTES / 1024 / 1024 }));
    } else {
      this.dialog
        .open<File, File, AvatarCropDialog>(AvatarCropDialog, { data: file })
        .closed.pipe(this.destroy)
        .subscribe((cropped) => {
          if (cropped instanceof File) {
            this.run(this.account.setAvatar(cropped), 'user.avatarSaved');
          }
        });
    }
  }

  protected openPassword(): void {
    this.dialog.open(PasswordDialog, { autoFocus: 'input' });
  }

  protected removeAvatar(): void {
    this.run(this.account.removeAvatar(), 'user.avatarRemoved');
  }

  private run(request: Observable<CurrentUser>, successKey: string): void {
    this.pending.set(true);
    request
      .pipe(
        finalize(() => this.pending.set(false)),
        this.destroy,
      )
      .subscribe({ next: () => this.notifications.success(this.i18n.t(successKey)), error: () => undefined });
  }
}
