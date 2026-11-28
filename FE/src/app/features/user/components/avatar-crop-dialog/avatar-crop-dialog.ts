import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, inject, signal, viewChild } from '@angular/core';
import { ImageCropperComponent } from 'ngx-image-cropper';

import { I18nService } from '../../../../core/i18n/i18n.service';
import { TranslatePipe } from '../../../../core/i18n/translate.pipe';
import { NotificationService } from '../../../../core/notifications/notification.service';
import { Dialog } from '../../../../shared/ui/dialog/dialog';
import { DinoLoader } from '../../../../shared/ui/dino-loader/dino-loader';

const MAX_SIDE_PX = 1024;

@Component({
  selector: 'app-avatar-crop-dialog',
  imports: [Dialog, DinoLoader, ImageCropperComponent, TranslatePipe],
  templateUrl: './avatar-crop-dialog.html',
  styleUrl: './avatar-crop-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarCropDialog {
  private readonly cropper = viewChild.required(ImageCropperComponent);
  private readonly notifications = inject(NotificationService);
  private readonly i18n = inject(I18nService);
  protected readonly ref = inject<DialogRef<File>>(DialogRef);

  protected readonly file = inject<File>(DIALOG_DATA);
  protected readonly maxSide = MAX_SIDE_PX;
  protected readonly ready = signal(false);
  protected readonly pending = signal(false);

  protected failed(): void {
    this.notifications.error(this.i18n.t('user.cropFailed'));
    this.ref.close();
  }

  protected async save(): Promise<void> {
    this.pending.set(true);

    try {
      const blob = (await this.cropper().crop('blob'))?.blob;

      if (blob) {
        this.ref.close(new File([blob], 'avatar.jpg', { type: 'image/jpeg' }));
      }
    } finally {
      this.pending.set(false);
    }
  }
}
