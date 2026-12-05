import type {
  AnalyzeRequestPayload,
  InputChannel,
  PressureTimelineStage,
  RiskDimension,
  RiskLevel,
  ScamAnalysisResult,
} from '../src/types/analysis.ts';

const VALID_CHANNELS: InputChannel[] = ['sms', 'whatsapp', 'email', 'transcript', 'screenshot'];
const VALID_RISK_LEVELS: RiskLevel[] = [
  'LOW',
  'MEDIUM',
  'HIGH',
  'LOW CONCERN',
  'SUSPICIOUS',
  'HIGH RISK',
  'CRITICAL ACTION RISK',
  'INCONCLUSIVE',
];

const VALID_STAGE_KEYS: PressureTimelineStage['stageKey'][] = [
  'initial_contact',
  'trust_building',
  'fear_induction',
  'pressure_escalation',
  'dangerous_request',
  'intervention_point',
];

const MAX_CONTENT_LENGTH = 15000;
const MAX_IMAGE_BASE64_LENGTH = 7_000_000; // ~5MB binary

export function validateAnalyzeRequest(body: unknown): {
  ok: true;
  data: AnalyzeRequestPayload;
} | {
  ok: false;
  error: string;
} {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Invalid request body. Expected JSON object.' };
  }

  const record = body as Record<string, unknown>;
  const channel = record.channel;
  if (typeof channel !== 'string' || !VALID_CHANNELS.includes(channel as InputChannel)) {
    return { ok: false, error: 'Invalid or missing communication channel.' };
  }

  const content = typeof record.content === 'string' ? record.content.trim() : '';
  const imageBase64 = typeof record.imageBase64 === 'string' ? record.imageBase64.trim() : undefined;
  const imageMimeType =
    typeof record.imageMimeType === 'string' ? record.imageMimeType.trim() : undefined;
  const demoScenarioId =
    typeof record.demoScenarioId === 'string' ? record.demoScenarioId.trim() : undefined;

  if (!content && !imageBase64 && !demoScenarioId) {
    return {
      ok: false,
      error: 'Please provide suspicious text, a transcript, or a screenshot to analyze.',
    };
  }

  if (content.length > MAX_CONTENT_LENGTH) {
    return {
      ok: false,
      error: `Submitted text is too long (maximum ${MAX_CONTENT_LENGTH} characters).`,
    };
  }

  if (imageBase64) {
    if (imageBase64.length > MAX_IMAGE_BASE64_LENGTH) {
      return { ok: false, error: 'Uploaded screenshot exceeds the 5 MB size limit.' };
    }
    const allowedMimes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!imageMimeType || !allowedMimes.includes(imageMimeType.toLowerCase())) {
      return { ok: false, error: 'Screenshot must be a PNG, JPEG, or WEBP image.' };
    }
  }

  return {
    ok: true,
    data: {
      channel: channel as InputChannel,
      content,
      imageBase64,
      imageMimeType,
      demoScenarioId,
    },
  };
}

function asString(val: unknown, fallback: string): string {
  return typeof val === 'string' && val.trim().length > 0 ? val.trim() : fallback;
}

function asStringArray(val: unknown, fallback: string[]): string[] {
  if (!Array.isArray(val)) return fallback;
  const cleaned = val
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim());
  return cleaned.length > 0 ? cleaned : fallback;
}

function sanitizeRiskDimension(val: unknown, defaultLabel: string): RiskDimension {
  const obj = val && typeof val === 'object' ? (val as Record<string, unknown>) : {};
  const rawScore = typeof obj.score === 'number' && Number.isFinite(obj.score) ? obj.score : 0;
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));
  const rawLevel = obj.level;
  const level: RiskDimension['level'] =
    rawLevel === 'low' || rawLevel === 'moderate' || rawLevel === 'high' || rawLevel === 'critical'
      ? rawLevel
      : score >= 80
        ? 'critical'
        : score >= 55
          ? 'high'
          : score >= 30
            ? 'moderate'
            : 'low';

  return {
    label: asString(obj.label, defaultLabel),
    score,
    level,
    summary: asString(obj.summary, 'No specific indicator details provided.'),
  };
}

export function validateAndNormalizeAnalysisResult(
  raw: unknown,
  meta: {
    id: string;
    channel: InputChannel;
    engine: 'ai' | 'rules';
    analysisSource: 'gemini-live' | 'fictional-demo-fallback' | 'rule-engine';
    isFictionalDemo: boolean;
    demoDisclaimer?: string;
  }
): ScamAnalysisResult {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Model returned non-object JSON payload.');
  }

  const r = raw as Record<string, unknown>;
  const oa =
    r.overallAssessment && typeof r.overallAssessment === 'object'
      ? (r.overallAssessment as Record<string, unknown>)
      : {};

  const riskLevel: RiskLevel =
    typeof oa.riskLevel === 'string' && VALID_RISK_LEVELS.includes(oa.riskLevel as RiskLevel)
      ? (oa.riskLevel as RiskLevel)
      : 'INCONCLUSIVE';

  const rd =
    r.riskDimensions && typeof r.riskDimensions === 'object'
      ? (r.riskDimensions as Record<string, unknown>)
      : {};

  const mc =
    r.manipulationChain && typeof r.manipulationChain === 'object'
      ? (r.manipulationChain as Record<string, unknown>)
      : {};

  const rawFingerprint = Array.isArray(r.manipulationFingerprint) ? r.manipulationFingerprint : [];
  const manipulationFingerprint = rawFingerprint
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => ({
      tactic: asString(item.tactic, 'Unclassified Pressure Tactic'),
      suspiciousPhrase: asString(item.suspiciousPhrase, 'See submitted content'),
      explanation: asString(item.explanation, 'Potential psychological pressure pattern.'),
      psychologicalEffect: asString(
        item.psychologicalEffect,
        'May increase urgency or reduce careful verification.'
      ),
      victimRisk: asString(
        item.victimRisk,
        'Could lead to premature disclosure of information or funds.'
      ),
      safeResponse: asString(
        item.safeResponse,
        'Pause and verify independently through an official channel.'
      ),
    }));

  const rawTimeline = Array.isArray(r.pressureTimeline) ? r.pressureTimeline : [];
  const pressureTimeline: PressureTimelineStage[] = rawTimeline
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => {
      const stageKey =
        typeof item.stageKey === 'string' &&
        VALID_STAGE_KEYS.includes(item.stageKey as PressureTimelineStage['stageKey'])
          ? (item.stageKey as PressureTimelineStage['stageKey'])
          : 'intervention_point';
      const evidenceType = item.evidenceType === 'observed' ? 'observed' : 'inferred';
      return {
        stageKey,
        stageTitle: asString(item.stageTitle, 'Manipulation Stage'),
        evidenceType,
        summary: asString(item.summary, 'Stage identified in communication.'),
        evidenceQuote:
          typeof item.evidenceQuote === 'string' && item.evidenceQuote.trim().length > 0
            ? item.evidenceQuote.trim()
            : null,
        psychologicalShift: asString(
          item.psychologicalShift,
          'Shifting the recipient toward compliance.'
        ),
      };
    });

  const ie =
    r.interventionEngine && typeof r.interventionEngine === 'object'
      ? (r.interventionEngine as Record<string, unknown>)
      : {};
  const rawSteps = Array.isArray(ie.steps) ? ie.steps : [];
  const steps = rawSteps
    .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
    .map((s, idx) => ({
      stepNumber: typeof s.stepNumber === 'number' ? s.stepNumber : idx + 1,
      title: asString(s.title, `Step ${idx + 1}`),
      instruction: asString(s.instruction, 'Pause and verify independently.'),
    }));

  const cm =
    r.counterManipulation && typeof r.counterManipulation === 'object'
      ? (r.counterManipulation as Record<string, unknown>)
      : {};
  const rawScripts = Array.isArray(cm.scripts) ? cm.scripts : [];
  const scripts = rawScripts
    .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
    .map((s) => ({
      label: asString(s.label, 'Safe Verification Response'),
      context: asString(s.context, 'Use when pressured to act immediately'),
      script: asString(
        s.script,
        'I will verify this independently through the official institution before taking any action.'
      ),
    }));

  const ep =
    r.escapePlan && typeof r.escapePlan === 'object'
      ? (r.escapePlan as Record<string, unknown>)
      : {};

  return {
    id: meta.id,
    analyzedAt: new Date().toISOString(),
    channel: meta.channel,
    engine: meta.engine,
    analysisSource: meta.analysisSource,
    isFictionalDemo: meta.isFictionalDemo,
    demoDisclaimer: meta.demoDisclaimer,
    overallAssessment: {
      riskLevel,
      headline: asString(oa.headline, 'Communication Analysis Complete'),
      summary: asString(
        oa.summary,
        'Review the manipulation indicators and verification guidance below.'
      ),
      confidenceNote: asString(
        oa.confidenceNote,
        'Assessment is based strictly on patterns observed in the submitted content and does not constitute 100% certainty.'
      ),
      isInconclusive: Boolean(oa.isInconclusive) || riskLevel === 'INCONCLUSIVE',
      distinctionNote: asString(
        oa.distinctionNote,
        'Suspicious communication indicators do not automatically prove identity; always verify through an independent official channel.'
      ),
    },
    riskDimensions: {
      manipulationIntensity: sanitizeRiskDimension(
        rd.manipulationIntensity,
        'Manipulation Intensity'
      ),
      impersonationIndicators: sanitizeRiskDimension(
        rd.impersonationIndicators,
        'Impersonation Indicators'
      ),
      urgencyAndCoercion: sanitizeRiskDimension(rd.urgencyAndCoercion, 'Urgency & Coercion'),
      financialRisk: sanitizeRiskDimension(rd.financialRisk, 'Financial Risk'),
      personalDataExposure: sanitizeRiskDimension(
        rd.personalDataExposure,
        'Personal Data Exposure'
      ),
      irreversibleActionRisk: sanitizeRiskDimension(
        rd.irreversibleActionRisk,
        'Irreversible Action Risk'
      ),
    },
    manipulationChain: {
      scammerTactic: asString(mc.scammerTactic, 'Pressure & Authority Framing'),
      psychologicalPressure: asString(mc.psychologicalPressure, 'Urgency / Fear'),
      victimRisk: asString(mc.victimRisk, 'Rushed decision without verification'),
      dangerousRequest: asString(mc.dangerousRequest, 'Unverified action or sensitive data'),
      aiIntervention: asString(mc.aiIntervention, 'Interrupt urgency and verify independently'),
      safeDecision: asString(mc.safeDecision, 'Pause, do not send money/OTPs, verify officially'),
    },
    manipulationFingerprint,
    pressureTimeline,
    interventionEngine: {
      attackerGoalBelief: asString(
        ie.attackerGoalBelief,
        'Wants the recipient to believe an urgent consequence requires immediate compliance.'
      ),
      exploitedEmotion: asString(ie.exploitedEmotion, 'Urgency, fear, or misplaced trust'),
      dangerousRequestedAction: asString(
        ie.dangerousRequestedAction,
        'Acting immediately without independent verification'
      ),
      potentialConsequence: asString(
        ie.potentialConsequence,
        'Potential financial loss or unauthorized exposure of personal credentials.'
      ),
      immediateInterruptAction: asString(
        ie.immediateInterruptAction,
        'Pause immediately and end the pressured interaction.'
      ),
      steps:
        steps.length > 0
          ? steps
          : [
              {
                stepNumber: 1,
                title: 'Pause',
                instruction: 'Stop and take a breath. You do not have to decide right now.',
              },
              {
                stepNumber: 2,
                title: 'Protect Information',
                instruction: 'Do not share OTPs, passwords, PINs, or transfer money.',
              },
              {
                stepNumber: 3,
                title: 'Verify Independently',
                instruction: 'Contact the official organization using a trusted website or number.',
              },
            ],
    },
    counterManipulation: {
      scripts:
        scripts.length > 0
          ? scripts
          : [
              {
                label: 'Independent Verification',
                context: 'When asked for urgent action',
                script:
                  'I will verify this independently through the official institution. I will not share financial information or OTPs here.',
              },
            ],
      verificationGuidance: asStringArray(cm.verificationGuidance, [
        'Use the official phone number on the back of your bank card or official government portal.',
      ]),
      actionableRecommendations: asStringArray(cm.actionableRecommendations, [
        'Speak with a trusted family member or friend before taking any action.',
      ]),
    },
    escapePlan: {
      openingCalmMessage: asString(
        ep.openingCalmMessage,
        'Pause. You do not have to act right now.'
      ),
      immediateStopWarning: asString(
        ep.immediateStopWarning,
        'Do not transfer money, share OTPs, or send identity documents while feeling pressured.'
      ),
      endingInteractionGuide: asStringArray(ep.endingInteractionGuide, [
        'Hang up the call or stop replying to the chat immediately.',
        'Legitimate authorities and banks never forbid you from hanging up to verify.',
      ]),
      independentVerificationSteps: asStringArray(ep.independentVerificationSteps, [
        'Look up the official helpline independently — never use a number or link from the suspicious message.',
      ]),
      trustedPersonMessageTemplate: asString(
        ep.trustedPersonMessageTemplate,
        'Hi, I just received an urgent message/call pressuring me to act quickly. Can you help me check if this is real before I do anything?'
      ),
    },
  };
}
