import type { AnalyzeRequestPayload, InputChannel, ScamAnalysisResult } from '../types/analysis';

export interface HealthStatus {
  ok: boolean;
  geminiConfigured: boolean;
  activeEngine: 'ai' | 'rules';
  model: string;
}

export interface DemoScenarioSummary {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  channel: InputChannel;
  sampleContent: string;
}

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function fetchHealth(): Promise<HealthStatus> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) {
      return { ok: false, geminiConfigured: false, activeEngine: 'rules', model: 'gemini-2.5-flash' };
    }
    return (await res.json()) as HealthStatus;
  } catch {
    return { ok: false, geminiConfigured: false, activeEngine: 'rules', model: 'gemini-2.5-flash' };
  }
}

export async function fetchDemoScenarios(): Promise<DemoScenarioSummary[]> {
  const res = await fetch('/api/demos');
  if (!res.ok) {
    throw new Error('Failed to load fictional demo scenarios.');
  }
  const data = (await res.json()) as { scenarios: DemoScenarioSummary[] };
  return data.scenarios;
}

export async function analyzeSubmission(
  payload: AnalyzeRequestPayload
): Promise<ScamAnalysisResult> {
  const res = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = (await res.json().catch(() => ({}))) as {
    result?: ScamAnalysisResult;
    error?: string;
    code?: string;
  };

  if (!res.ok || !data.result) {
    throw new ApiError(
      data.error || 'Analysis failed. Please check your input and try again.',
      res.status,
      data.code
    );
  }

  return data.result;
}
