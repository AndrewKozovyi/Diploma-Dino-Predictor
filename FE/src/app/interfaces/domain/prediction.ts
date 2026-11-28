import type { Sort } from '../core/sort';
import type { UserSummary } from './user';

export interface DinoType {
  code: string;
  name: string;
}

export interface PredictionCandidate {
  rank: number;
  probability: number;
  dinoType: DinoType;
}

export interface PredictionSummary {
  id: string;
  createdAt: string;
  originalFileName: string;
  dinoType: DinoType;
  probability: number;
  user: UserSummary | null;
}

export interface PredictionDetails {
  id: string;
  createdAt: string;
  originalFileName: string;
  imageUrl: string;
  camImageUrl: string | null;
  modelVersion: string;
  processingMs: number;
  user: UserSummary | null;
  candidates: PredictionCandidate[];
}

export interface PredictionQuery {
  top?: number;
  skip?: number;
  dinoTypeCode?: string;
  userId?: string;
  userName?: string;
  from?: string;
  to?: string;
  sort?: Sort;
}

export interface PredictionDialogData {
  predictionId: string;
  withUser: boolean;
}
