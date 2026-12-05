import { randomUUID } from 'node:crypto';
import type { ScamAnalysisResult } from '../src/types/analysis.ts';
import { getDemoScenarioById } from './fallbackScenarios.ts';
import { analyzeWithGemini } from './gemini.ts';
import { analyzeWithRuleEngine } from './ruleEngine.ts';
import { validateAnalyzeRequest, validateAndNormalizeAnalysisResult } from './validate.ts';

export interface HandlerResponse {
  status: number;
  body: Record<string, unknown>;
}

export async function handleAnalyzeRequest(rawBody: unknown): Promise<HandlerResponse> {
  const validation = validateAnalyzeRequest(rawBody);
  if (!validation.ok) {
    return { status: 400, body: { error: validation.error } };
  }

  const payload = validation.data;
  const id = randomUUID();
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());

  // Without a Gemini key:
  if (!geminiConfigured) {
    // 1. Screenshot uploads without an AI key cannot be read offline
    if (payload.imageBase64) {
      return {
        status: 400,
        body: {
          code: 'SCREENSHOT_REQUIRES_AI',
          error: 'Screenshot reading needs the AI mode. Please paste the message text instead.',
        },
      };
    }

    // 2. Demo scenario without key -> deterministic demo scenario
    if (payload.demoScenarioId) {
      const scenario = getDemoScenarioById(payload.demoScenarioId);
      if (!scenario) {
        return { status: 404, body: { error: 'Requested demo scenario was not found.' } };
      }
      const result: ScamAnalysisResult = {
        ...scenario.analysis,
        id,
        analyzedAt: new Date().toISOString(),
        engine: 'rules',
        analysisSource: 'fictional-demo-fallback',
        isFictionalDemo: true,
      };
      return { status: 200, body: { engine: 'rules', result } };
    }

    // 3. Any custom text/SMS/WhatsApp/email/transcript -> offline ruleEngine
    const result = analyzeWithRuleEngine(payload.content, payload.channel, id);
    return { status: 200, body: { engine: 'rules', result } };
  }

  // With GEMINI_API_KEY configured: try Gemini (with 8s timeout), fall back to ruleEngine on failure
  try {
    const rawModelOutput = await analyzeWithGemini(payload);
    const result = validateAndNormalizeAnalysisResult(rawModelOutput, {
      id,
      channel: payload.channel,
      engine: 'ai',
      analysisSource: 'gemini-live',
      isFictionalDemo: Boolean(payload.demoScenarioId),
      demoDisclaimer: payload.demoScenarioId
        ? 'FICTIONAL DEMONSTRATION: Analysed with Gemini AI on a simulated scam scenario.'
        : undefined,
    });
    return { status: 200, body: { engine: 'ai', result } };
  } catch {
    if (payload.demoScenarioId) {
      const scenario = getDemoScenarioById(payload.demoScenarioId);
      if (scenario) {
        const result: ScamAnalysisResult = {
          ...scenario.analysis,
          id,
          analyzedAt: new Date().toISOString(),
          engine: 'rules',
          analysisSource: 'fictional-demo-fallback',
          isFictionalDemo: true,
          demoDisclaimer:
            'FICTIONAL DEMONSTRATION: AI mode was unavailable, so the on-device rule engine sample is shown.',
        };
        return { status: 200, body: { engine: 'rules', result } };
      }
    }

    if (payload.imageBase64 && !payload.content) {
      return {
        status: 502,
        body: {
          code: 'SCREENSHOT_REQUIRES_AI',
          error: 'Screenshot reading needs the AI mode. Please paste the message text instead.',
        },
      };
    }

    const result = analyzeWithRuleEngine(payload.content, payload.channel, id);
    return { status: 200, body: { engine: 'rules', result } };
  }
}
