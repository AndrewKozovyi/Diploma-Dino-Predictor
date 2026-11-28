import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import type { PredictionDetails } from '../../../../interfaces/domain/prediction';
import { PredictionImages } from '../prediction-images/prediction-images';
import { PredictionMeta } from '../prediction-meta/prediction-meta';
import { PredictionOverview } from '../prediction-overview/prediction-overview';

@Component({
  selector: 'app-prediction-result',
  imports: [PredictionImages, PredictionMeta, PredictionOverview],
  templateUrl: './prediction-result.html',
  styleUrl: './prediction-result.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PredictionResult {
  readonly prediction = input.required<PredictionDetails>();
}
