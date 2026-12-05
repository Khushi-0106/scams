import type { AnalyzeRequestPayload, InputChannel, ScamAnalysisResult } from '../types/analysis';
import { analyzeWithRuleEngine } from '../../server/ruleEngine';
import { DEMO_SCENARIOS } from '../../server/fallbackScenarios';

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

function makeClientId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getOfflineDemoList(): DemoScenarioSummary[] {
  return DEMO_SCENARIOS.map((s) => ({
    id: s.id,
    title: s.title,
    subtitle: s.subtitle,
    badge: s.badge,
    channel: s.channel,
    sampleContent: s.sampleContent,
  }));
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
  try {
    const res = await fetch('/api/demos');
    if (!res.ok) {
      return getOfflineDemoList();
    }
    const data = (await res.json()) as { scenarios?: DemoScenarioSummary[] };
    return Array.isArray(data.scenarios) && data.scenarios.length > 0
      ? data.scenarios
      : getOfflineDemoList();
  } catch {
    return getOfflineDemoList();
  }
}

export async function analyzeSubmission(
  payload: AnalyzeRequestPayload
): Promise<ScamAnalysisResult> {
  try {
    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = (await res.json().catch(() => null)) as {
      result?: ScamAnalysisResult;
      error?: string;
      code?: string;
    } | null;

    if (res.ok && data?.result) {
      return data.result;
    }

    // If the server explicitly rejected invalid user input (400) or image-only without AI, throw that message
    if (res.status >= 400 && res.status < 500 && data?.error) {
      throw new ApiError(data.error, res.status, data.code);
    }
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    // Network or 5xx/serverless failure: fall through to local on-device rule engine below
  }

  // Client-side deterministic fallback for text or demo scenarios
  if (payload.demoScenarioId) {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === payload.demoScenarioId);
    if (scenario) {
      return {
        ...scenario.analysis,
        id: makeClientId(),
        analyzedAt: new Date().toISOString(),
        engine: 'rules',
        analysisSource: 'fictional-demo-fallback',
        isFictionalDemo: true,
      };
    }
  }

  if (payload.content && payload.content.trim()) {
    return analyzeWithRuleEngine(payload.content.trim(), payload.channel, makeClientId());
  }

  throw new ApiError(
    'Screenshot reading needs AI mode. Please paste the message text instead.',
    400,
    'SCREENSHOT_REQUIRES_AI'
  );
}
