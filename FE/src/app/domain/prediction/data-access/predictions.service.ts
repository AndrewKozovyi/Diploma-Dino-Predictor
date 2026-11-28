import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ODataQuery } from '../../../core/http/odata-query';
import type { PredictionDetails, PredictionQuery, PredictionSummary } from '../../../interfaces/domain/prediction';
import type { Page } from '../../../interfaces/shared/page';
import { startOfLocalDay } from '../../../shared/utils/local-day';
import { PredictionsApi } from './predictions-api';

@Injectable({ providedIn: 'root' })
export class PredictionsService {
  private readonly api = inject(PredictionsApi);

  create(image: File): Observable<PredictionDetails> {
    const body = new FormData();
    body.append('image', image, image.name);

    return this.api.create(body);
  }

  getAll({
    top,
    skip,
    dinoTypeCode,
    userId,
    userName,
    from,
    to,
    sort,
  }: PredictionQuery): Observable<Page<PredictionSummary>> {
    const params = new ODataQuery()
      .top(top)
      .skip(skip)
      .orderBy(sort)
      .filter('DinoType/Code', 'eq', dinoTypeCode)
      .filterId('User/Id', userId)
      .filter('User/DisplayName', 'contains', userName?.trim())
      .filter('CreatedAt', 'ge', from && startOfLocalDay(from))
      .filter('CreatedAt', 'lt', to && startOfLocalDay(to, 1))
      .toParams();

    return this.api.getAll(params);
  }

  getById(id: string): Observable<PredictionDetails> {
    return this.api.getById(id);
  }
}
