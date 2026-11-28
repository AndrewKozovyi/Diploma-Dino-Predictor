import type { LocalFormatService } from '../../../../core/i18n/local-format.service';
import type { PredictionSummary } from '../../../../interfaces/domain/prediction';
import type { GridColumn, GridSchema } from '../../../../interfaces/shared/grid';
import { UserLink } from '../../../user/ui/user-link/user-link';
import { ConfidenceMeter } from '../confidence-meter/confidence-meter';
import { PredictionCard } from '../prediction-card/prediction-card';

export const USER_SORT_KEY = 'User/DisplayName';

export const predictionsGrid = (
  format: LocalFormatService,
  { sortable = false, withUser = true } = {},
): GridSchema<PredictionSummary> => {
  const sortKey = (key: string): string | undefined => (sortable ? key : undefined);
  const userColumn: GridColumn<PredictionSummary> = {
    headerKey: 'prediction.columns.user',
    sortKey: sortKey(USER_SORT_KEY),
    width: 'minmax(8rem, 1fr)',
    component: UserLink,
    inputs: (prediction) => ({ user: prediction.user }),
  };

  return {
    columns: [
      {
        headerKey: 'prediction.columns.dino',
        sortKey: sortKey('DinoType/Name'),
        width: 'minmax(8rem, 1.2fr)',
        value: (prediction) => prediction.dinoType.name,
        style: 'strong',
      },
      {
        headerKey: 'prediction.columns.confidence',
        sortKey: sortKey('Probability'),
        width: 'minmax(10rem, 1.2fr)',
        component: ConfidenceMeter,
        inputs: (prediction) => ({ value: prediction.probability }),
      },
      ...(withUser ? [userColumn] : []),
      {
        headerKey: 'prediction.columns.file',
        width: 'minmax(0, 1fr)',
        value: (prediction) => prediction.originalFileName,
      },
      {
        headerKey: 'prediction.columns.date',
        sortKey: sortKey('CreatedAt'),
        width: '12rem',
        value: (prediction) => format.date(prediction.createdAt),
        style: 'muted',
      },
    ],
    card: { component: PredictionCard, inputs: (prediction) => ({ prediction, withUser }) },
  };
};
