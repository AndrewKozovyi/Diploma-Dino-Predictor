import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { LocalDatePipe } from '../../../../core/i18n/local-date.pipe';
import { TranslatePipe } from '../../../../core/i18n/translate.pipe';
import type { PredictionDetails } from '../../../../interfaces/domain/prediction';
import { UserLink } from '../../../user/ui/user-link/user-link';

@Component({
  selector: 'app-prediction-meta',
  imports: [LocalDatePipe, TranslatePipe, UserLink],
  templateUrl: './prediction-meta.html',
  styleUrl: './prediction-meta.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PredictionMeta {
  readonly prediction = input.required<PredictionDetails>();
  readonly withUser = input(false);
}
