import { ChangeDetectionStrategy, Component } from '@angular/core';

import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { PredictionHistory } from '../../domain/prediction/ui/prediction-history/prediction-history';

@Component({
  selector: 'app-history',
  imports: [PredictionHistory, TranslatePipe],
  templateUrl: './history.html',
  styleUrl: './history.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class History {}
