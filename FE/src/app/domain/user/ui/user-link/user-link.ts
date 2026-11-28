import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TranslatePipe } from '../../../../core/i18n/translate.pipe';
import type { UserSummary } from '../../../../interfaces/domain/user';
import { Avatar } from '../../../../shared/ui/avatar/avatar';

@Component({
  selector: 'app-user-link',
  imports: [Avatar, RouterLink, TranslatePipe],
  templateUrl: './user-link.html',
  styleUrl: './user-link.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserLink {
  readonly user = input.required<UserSummary | null>();
}
