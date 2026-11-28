import { DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ValidationErrors, Validators } from '@angular/forms';
import { finalize } from 'rxjs';

import { I18nService } from '../../../../core/i18n/i18n.service';
import { TranslatePipe } from '../../../../core/i18n/translate.pipe';
import { NotificationService } from '../../../../core/notifications/notification.service';
import { passwordValidators } from '../../../../domain/user/account-rules';
import { AccountService } from '../../../../domain/user/data-access/account.service';
import { SessionService } from '../../../../domain/user/data-access/session.service';
import { Dialog } from '../../../../shared/ui/dialog/dialog';
import { SchemaForm } from '../../../../shared/ui/schema-form/schema-form';
import { passwordForm } from './password-dialog.schema';

const passwordsMatch = (group: AbstractControl): ValidationErrors | null =>
  group.get('newPassword')?.value === group.get('repeatPassword')?.value ? null : { mismatch: true };

@Component({
  selector: 'app-password-dialog',
  imports: [Dialog, SchemaForm, TranslatePipe],
  templateUrl: './password-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasswordDialog {
  private readonly account = inject(AccountService);
  private readonly notifications = inject(NotificationService);
  private readonly i18n = inject(I18nService);
  protected readonly ref = inject(DialogRef);

  protected readonly hasPassword = inject(SessionService).user()?.hasPassword ?? false;
  protected readonly schema = passwordForm(this.hasPassword);
  protected readonly pending = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group(
    {
      currentPassword: ['', this.hasPassword ? Validators.required : null],
      newPassword: ['', passwordValidators],
      repeatPassword: ['', Validators.required],
    },
    { validators: passwordsMatch },
  );

  protected save(): void {
    if (this.pending()) {
      return;
    }

    const { currentPassword, newPassword } = this.form.getRawValue();
    this.pending.set(true);
    this.account
      .changePassword({ currentPassword: this.hasPassword ? currentPassword : null, newPassword })
      .pipe(finalize(() => this.pending.set(false)))
      .subscribe({
        next: () => {
          this.notifications.success(this.i18n.t('user.passwordSaved'));
          this.ref.close();
        },
        error: () => undefined,
      });
  }
}
