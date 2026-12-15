export type TaskType =
  | 'chat'
  | 'classification_extraction'
  | 'summarisation'
  | 'code_generation'
  | 'rag_qa'
  | 'agentic_multistep';

export type QualityRequirement =
  | 'must_stay_frontier'
  | 'good_enough'
  | 'cheapest_that_works';

export interface WorkloadLine {
  id: string;
  label?: string;
  providerId: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  /** Fraction [0, 1] of input tokens that form a repeated prefix (system prompt / shared context). */
  repeatedPrefixShare: number;
  /** Fraction [0, 1] of requests that can tolerate up to 24h batch latency. */
  batchableShare: number;
}
