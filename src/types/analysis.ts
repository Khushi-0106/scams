export type InputChannel = 'sms' | 'whatsapp' | 'email' | 'transcript' | 'screenshot';

export type RiskLevel =
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'
  | 'LOW CONCERN'
  | 'SUSPICIOUS'
  | 'HIGH RISK'
  | 'CRITICAL ACTION RISK'
  | 'INCONCLUSIVE';

export type EvidenceType = 'observed' | 'inferred';

export interface RiskDimension {
  label: string;
  score: number; // 0 to 100
  level: 'low' | 'moderate' | 'high' | 'critical';
  summary: string;
}

export interface ManipulationTacticItem {
  tactic: string;
  suspiciousPhrase: string;
  explanation: string;
  psychologicalEffect: string;
  victimRisk: string;
  safeResponse: string;
}

export interface PressureTimelineStage {
  stageKey:
    | 'initial_contact'
    | 'trust_building'
    | 'fear_induction'
    | 'pressure_escalation'
    | 'dangerous_request'
    | 'intervention_point';
  stageTitle: string;
  evidenceType: EvidenceType;
  summary: string;
  evidenceQuote: string | null;
  psychologicalShift: string;
}

export interface InterventionEngineOutput {
  attackerGoalBelief: string;
  exploitedEmotion: string;
  dangerousRequestedAction: string;
  potentialConsequence: string;
  immediateInterruptAction: string;
  steps: {
    stepNumber: number;
    title: string;
    instruction: string;
  }[];
}

export interface CounterManipulationScript {
  label: string;
  context: string;
  script: string;
}

export interface ManipulationChainSummary {
  scammerTactic: string;
  psychologicalPressure: string;
  victimRisk: string;
  dangerousRequest: string;
  aiIntervention: string;
  safeDecision: string;
}

export interface ScamAnalysisResult {
  id: string;
  analyzedAt: string;
  channel: InputChannel;
  engine: 'ai' | 'rules';
  analysisSource: 'gemini-live' | 'fictional-demo-fallback' | 'rule-engine';
  isFictionalDemo: boolean;
  demoDisclaimer?: string;
  overallAssessment: {
    riskLevel: RiskLevel;
    headline: string;
    summary: string;
    confidenceNote: string;
    isInconclusive: boolean;
    distinctionNote: string;
  };
  riskDimensions: {
    manipulationIntensity: RiskDimension;
    impersonationIndicators: RiskDimension;
    urgencyAndCoercion: RiskDimension;
    financialRisk: RiskDimension;
    personalDataExposure: RiskDimension;
    irreversibleActionRisk: RiskDimension;
  };
  manipulationChain: ManipulationChainSummary;
  manipulationFingerprint: ManipulationTacticItem[];
  pressureTimeline: PressureTimelineStage[];
  interventionEngine: InterventionEngineOutput;
  counterManipulation: {
    scripts: CounterManipulationScript[];
    verificationGuidance: string[];
    actionableRecommendations: string[];
  };
  escapePlan: {
    openingCalmMessage: string;
    immediateStopWarning: string;
    endingInteractionGuide: string[];
    independentVerificationSteps: string[];
    trustedPersonMessageTemplate: string;
  };
}

export interface AnalyzeRequestPayload {
  channel: InputChannel;
  content: string;
  imageBase64?: string;
  imageMimeType?: string;
  demoScenarioId?: string;
}

export interface HistoryEntry {
  id: string;
  analyzedAt: string;
  channel: InputChannel;
  riskLevel: RiskLevel;
  headline: string;
  snippet: string;
  isFictionalDemo: boolean;
  result: ScamAnalysisResult;
}
