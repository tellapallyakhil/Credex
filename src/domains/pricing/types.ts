import type { TaskType } from '@/domains/workload';

export type ProviderId =
  | 'openai'
  | 'anthropic'
  | 'google'
  | 'mistral'
  | 'deepseek'
  | 'hosted_open_weight';

export type ModelSizeTier = 'flagship' | 'mid_tier' | 'smallest';

export type QualityTier = 'frontier' | 'strong' | 'capable';

export interface ModelPricing {
  id: string;
  providerId: ProviderId;
  displayName: string;
  sizeTier: ModelSizeTier;
  /** USD per 1M input tokens */
  inputPer1M: number;
  /** USD per 1M output tokens */
  outputPer1M: number;
  /** USD per 1M cached input tokens written (if supported) */
  cacheWritePer1M?: number;
  /** USD per 1M cached input tokens read (if supported) */
  cacheReadPer1M?: number;
  /** Fractional discount [0, 1] for 24h batch API (if supported) */
  batchDiscount?: number;
  qualityByTask: Record<TaskType, QualityTier>;
  sourceUrl: string;
  checkedAt: string;
}
