import type { WorkloadLine } from './types';

const STORAGE_KEY = 'meterline_workload_lines_v1';

export const DEFAULT_WORKLOAD_LINES: WorkloadLine[] = [
  {
    id: 'line-1',
    label: 'Customer Support Chat',
    providerId: 'openai',
    modelId: 'gpt-6.3-astra',
    requestsPerMonth: 40_000,
    avgInputTokens: 1_800,
    avgOutputTokens: 350,
    taskType: 'chat',
    qualityRequirement: 'good_enough',
    repeatedPrefixShare: 0.65,
    batchableShare: 0,
  },
];

export function loadWorkloadLines(): WorkloadLine[] {
  if (typeof window === 'undefined') {
    return DEFAULT_WORKLOAD_LINES;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_WORKLOAD_LINES;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_WORKLOAD_LINES;
    }
    return parsed as WorkloadLine[];
  } catch {
    return DEFAULT_WORKLOAD_LINES;
  }
}

export function saveWorkloadLines(lines: WorkloadLine[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}
