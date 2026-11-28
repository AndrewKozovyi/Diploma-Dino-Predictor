import { DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { finalize } from 'rxjs';

import { TranslatePipe } from '../../../../core/i18n/translate.pipe';
import { AccountService } from '../../../../domain/user/data-access/account.service';
import { SessionService } from '../../../../domain/user/data-access/session.service';
import { Dialog } from '../../../../shared/ui/dialog/dialog';
import { SchemaForm } from '../../../../shared/ui/schema-form/schema-form';
import { deleteAccountForm } from './delete-account-dialog.schema';

@Component({
  selector: 'app-delete-account-dialog',
  imports: [Dialog, SchemaForm, TranslatePipe],
  templateUrl: './delete-account-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeleteAccountDialog {
  private readonly account = inject(AccountService);
  protected readonly ref = inject<DialogRef<boolean>>(DialogRef);

  protected readonly hasPassword = inject(SessionService).user()?.hasPassword ?? false;
  protected readonly schema = deleteAccountForm(this.hasPassword);
  protected readonly pending = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    password: ['', this.hasPassword ? Validators.required : null],
  });

  protected confirm(): void {
    if (this.pending()) {
      return;
    }

    this.pending.set(true);
    this.account
      .delete({ password: this.hasPassword ? this.form.controls.password.value : null })
      .pipe(finalize(() => this.pending.set(false)))
      .subscribe({ next: () => this.ref.close(true), error: () => undefined });
  }
}
