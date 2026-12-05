import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAnalyzeRequest, validateAndNormalizeAnalysisResult } from '../validate.ts';
import { handleAnalyzeRequest } from '../analyzeHandler.ts';
import { DEMO_SCENARIOS } from '../fallbackScenarios.ts';

test('J: validateAnalyzeRequest rejects empty submissions', () => {
  const res = validateAnalyzeRequest({ channel: 'sms', content: '   ' });
  assert.equal(res.ok, false);
});

test('K: validateAnalyzeRequest rejects very long input (> 15,000 chars)', () => {
  const res = validateAnalyzeRequest({ channel: 'sms', content: 'a'.repeat(15001) });
  assert.equal(res.ok, false);
});

test('L: validateAnalyzeRequest rejects invalid image mime types', () => {
  const res = validateAnalyzeRequest({
    channel: 'screenshot',
    content: '',
    imageBase64: 'YWJj',
    imageMimeType: 'image/svg+xml',
  });
  assert.equal(res.ok, false);
});

test('validateAndNormalizeAnalysisResult normalizes partial model output safely', () => {
  const normalized = validateAndNormalizeAnalysisResult(
    {
      overallAssessment: {
        riskLevel: 'HIGH RISK',
        headline: 'Test Headline',
      },
      manipulationFingerprint: [
        {
          tactic: 'Urgency',
          suspiciousPhrase: 'Act in 10 minutes',
        },
      ],
    },
    {
      id: 'test-1',
      channel: 'whatsapp',
      engine: 'ai',
      analysisSource: 'gemini-live',
      isFictionalDemo: false,
    }
  );

  assert.equal(normalized.overallAssessment.riskLevel, 'HIGH RISK');
  assert.equal(normalized.manipulationFingerprint.length, 1);
  assert.equal(normalized.manipulationFingerprint[0].tactic, 'Urgency');
  assert.ok(normalized.interventionEngine.steps.length >= 1);
});

test('M & O: handleAnalyzeRequest falls back to rule engine when Gemini fails or times out', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  const prevFetch = globalThis.fetch;
  process.env.GEMINI_API_KEY = 'fake-test-key';
  globalThis.fetch = (async () => {
    throw new Error('Network error or timeout');
  }) as typeof fetch;

  try {
    const res = await handleAnalyzeRequest({
      channel: 'sms',
      content: 'Your bank account will be blocked tonight. Share your 6-digit OTP immediately.',
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.engine, 'rules');
    const result = res.body.result as {
      analysisSource: string;
      overallAssessment: { riskLevel: string };
    };
    assert.equal(result.analysisSource, 'rule-engine');
    assert.equal(result.overallAssessment.riskLevel, 'CRITICAL ACTION RISK');
  } finally {
    globalThis.fetch = prevFetch;
    if (prevKey !== undefined) {
      process.env.GEMINI_API_KEY = prevKey;
    } else {
      delete process.env.GEMINI_API_KEY;
    }
  }
});

test('N & P: handleAnalyzeRequest serves all 7 deterministic fictional demos when GEMINI_API_KEY is unset', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    assert.equal(DEMO_SCENARIOS.length, 7);
    for (const scenario of DEMO_SCENARIOS) {
      const res = await handleAnalyzeRequest({
        channel: scenario.channel,
        content: scenario.sampleContent,
        demoScenarioId: scenario.id,
      });
      assert.equal(res.status, 200);
      const result = res.body.result as { isFictionalDemo: boolean; analysisSource: string };
      assert.equal(result.isFictionalDemo, true);
      assert.equal(result.analysisSource, 'fictional-demo-fallback');
    }
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  }
});
