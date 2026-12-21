import type { WorkloadLine } from '@/domains/workload';

export interface ExtractedWorkloadLine {
  line: WorkloadLine;
  /** Field names whose values were inferred by the LLM rather than explicitly stated. */
  inferredFields: Array<keyof WorkloadLine>;
}

export type IntakeParseResult =
  | {
      status: 'ok';
      lines: ExtractedWorkloadLine[];
    }
  | {
      status: 'fallback';
      reason:
        | 'timeout'
        | 'invalid_schema'
        | 'rate_limited'
        | 'budget_exhausted'
        | 'off_topic'
        | 'disabled'
        | 'error';
      message: string;
    };
