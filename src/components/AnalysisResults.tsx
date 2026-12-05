import { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  MessageSquareQuote,
  OctagonAlert,
  Copy,
  Check,
  Info,
  Search,
  Users,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { ScamAnalysisResult } from '../types/analysis';
import { RiskBadge, getRiskStyle } from './RiskBadge';
import { ManipulationChainViz } from './ManipulationChainViz';

interface AnalysisResultsProps {
  result: ScamAnalysisResult;
  onEnterEscapeMode: () => void;
  onAnalyzeAnother: () => void;
}

export function AnalysisResults({
  result,
  onEnterEscapeMode,
  onAnalyzeAnother,
}: AnalysisResultsProps) {
  const [copiedScriptIdx, setCopiedScriptIdx] = useState<number | null>(null);
  const [showTrustedHelper, setShowTrustedHelper] = useState(false);
  const [copiedTrusted, setCopiedTrusted] = useState(false);
  const [showFullDetails, setShowFullDetails] = useState(false);
  const riskStyle = getRiskStyle(result.overallAssessment.riskLevel);

  const handleCopyScript = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedScriptIdx(idx);
      setTimeout(() => setCopiedScriptIdx(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleCopyTrusted = async () => {
    try {
      await navigator.clipboard.writeText(result.escapePlan.trustedPersonMessageTemplate);
      setCopiedTrusted(true);
      setTimeout(() => setCopiedTrusted(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-12">
      {/* Engine metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#697586]">
        <span className="inline-flex items-center rounded border border-[#E1E6ED] bg-[#FFFFFF] px-2.5 py-1 font-medium text-[#202C43]">
          {result.engine === 'ai' ? 'Analysed by: Gemini AI' : 'Analysed by: On-device rule engine'}
        </span>
        <span className="rounded border border-[#E1E6ED] bg-[#FFFFFF] px-2.5 py-1 font-semibold uppercase">
          {result.channel}
        </span>
      </div>

      {result.isFictionalDemo && (
        <div className="rounded-lg border border-[#E1E6ED] bg-[#EEF4FA] p-4 flex items-start gap-3">
          <Info className="h-5 w-5 text-[#3157A4] shrink-0 mt-0.5 stroke-[1.75]" />
          <p className="text-sm text-[#202C43]">
            {result.demoDisclaimer ||
              'FICTIONAL EXAMPLE: This report is based on a simulated scam scenario.'}
          </p>
        </div>
      )}

      {/* Main Editorial Report Document */}
      <article className="rounded-lg border border-[#E1E6ED] bg-[#FFFFFF] divide-y divide-[#E1E6ED]">
        {/* A. WHAT MAY BE HAPPENING */}
        <section className={`p-5 sm:p-7 space-y-3 ${riskStyle.bg}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#3157A4]">
              A. What may be happening
            </p>
            <RiskBadge level={result.overallAssessment.riskLevel} size="lg" />
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-[#202C43] leading-snug">
            {result.overallAssessment.headline}
          </h1>

          <p className="text-base text-[#202C43] leading-relaxed">
            {result.overallAssessment.summary}
          </p>

          <p className="text-xs text-[#697586]">{result.overallAssessment.distinctionNote}</p>
        </section>

        {/* B. WHAT THEY WANT YOU TO DO */}
        <section className="p-5 sm:p-7 space-y-2.5 border-l-4 border-l-[#B42332]">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-[#B42332] shrink-0 stroke-[1.75]" />
            <p className="text-xs font-bold uppercase tracking-wider text-[#B42332]">
              B. What they want you to do
            </p>
          </div>

          <p className="text-lg font-bold text-[#202C43] leading-snug">
            {result.interventionEngine.dangerousRequestedAction}
          </p>

          <p className="text-sm sm:text-base text-[#697586] leading-relaxed">
            {result.interventionEngine.potentialConsequence}
          </p>
        </section>

        {/* C. HOW THEY ARE PRESSURING YOU */}
        <section className="p-5 sm:p-7 space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#3157A4]">
              C. How they are pressuring you
            </p>
            <h2 className="text-lg font-bold text-[#202C43] mt-0.5">
              Pressure tactics found in this message
            </h2>
          </div>

          {result.manipulationFingerprint.length === 0 ? (
            <div className="rounded-md border border-[#E1E6ED] bg-[#FAF9F6] p-4 text-sm sm:text-base text-[#697586]">
              No strong pressure phrases were found in this text. Still, never share OTPs or PINs
              and always verify using an official number.
            </div>
          ) : (
            <div className="divide-y divide-[#E1E6ED] border-t border-[#E1E6ED]">
              {result.manipulationFingerprint.map((item, idx) => (
                <div key={idx} className="py-4 space-y-2.5">
                  <span className="inline-block rounded border border-[#E1E6ED] bg-[#E8EDFA] px-2.5 py-0.5 text-xs font-bold uppercase text-[#3157A4]">
                    {item.tactic}
                  </span>

                  <div className="space-y-2 text-sm sm:text-base">
                    <p>
                      <strong className="text-[#202C43]">What they said: </strong>
                      <span className="text-[#202C43]">“{item.suspiciousPhrase}”</span>
                    </p>
                    <p>
                      <strong className="text-[#3157A4]">What it may mean: </strong>
                      <span className="text-[#697586]">{item.explanation}</span>
                    </p>
                    <p>
                      <strong className="text-[#B42332]">Why it is dangerous: </strong>
                      <span className="text-[#697586]">{item.victimRisk}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* D. WHAT YOU SHOULD DO RIGHT NOW */}
        <section className="p-5 sm:p-7 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#237A50] shrink-0 stroke-[1.75]" />
            <p className="text-xs font-bold uppercase tracking-wider text-[#237A50]">
              D. What you should do right now
            </p>
          </div>

          <div className="rounded-md border border-[#E1E6ED] border-l-4 border-l-[#237A50] bg-[#E5F5EC] p-4">
            <p className="text-base font-bold text-[#202C43]">
              {result.interventionEngine.immediateInterruptAction}
            </p>
          </div>

          <ol className="divide-y divide-[#E1E6ED] border-t border-[#E1E6ED]">
            {result.interventionEngine.steps.map((step) => (
              <li key={step.stepNumber} className="flex items-start gap-3.5 py-3.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#EEF4FA] text-xs font-bold text-[#3157A4] mt-0.5">
                  {step.stepNumber}
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-[#202C43]">{step.title}</p>
                  <p className="text-sm sm:text-base text-[#697586]">{step.instruction}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* E. WHAT YOU CAN SAY TO THEM */}
        <section className="p-5 sm:p-7 space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquareQuote className="h-4 w-4 text-[#3157A4] shrink-0 stroke-[1.75]" />
            <p className="text-xs font-bold uppercase tracking-wider text-[#3157A4]">
              E. What you can say to them
            </p>
          </div>

          <div className="space-y-3">
            {result.counterManipulation.scripts.map((s, idx) => (
              <div
                key={idx}
                className="rounded-md border border-[#E1E6ED] bg-[#FAF9F6] p-4 space-y-3"
              >
                <div>
                  <p className="text-xs font-bold uppercase text-[#3157A4]">{s.label}</p>
                  <p className="text-base text-[#202C43] font-medium mt-1">“{s.script}”</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyScript(s.script, idx)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#3157A4] px-4 py-2 text-sm font-semibold text-[#FFFFFF] hover:bg-[#274685] cursor-pointer"
                >
                  {copiedScriptIdx === idx ? (
                    <>
                      <Check className="h-4 w-4 stroke-[1.75]" />
                      <span>COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 stroke-[1.75]" />
                      <span>COPY RESPONSE</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* F. WHAT TO DO NEXT */}
        <section className="p-5 sm:p-7 space-y-4 bg-[#EEF4FA]">
          <p className="text-xs font-bold uppercase tracking-wider text-[#697586]">
            F. What to do next
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onAnalyzeAnother}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-md bg-[#3157A4] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#274685] cursor-pointer"
            >
              <Search className="h-4 w-4 stroke-[1.75]" />
              <span>Check another message</span>
            </button>

            <button
              type="button"
              onClick={onEnterEscapeMode}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-md border border-[#B42332]/35 bg-[#FCEBEC] px-4 py-2.5 text-sm font-semibold text-[#B42332] hover:bg-[#B42332] hover:text-[#FFFFFF] cursor-pointer"
            >
              <OctagonAlert className="h-4 w-4 stroke-[1.75]" />
              <span>Open emergency mode</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTrustedHelper((prev) => !prev)}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-md border border-[#E1E6ED] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#237A50] hover:bg-[#E5F5EC] cursor-pointer"
            >
              <Users className="h-4 w-4 stroke-[1.75]" />
              <span>Ask a trusted person for help</span>
            </button>

            <button
              type="button"
              onClick={() => setShowFullDetails((prev) => !prev)}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-md border border-[#E1E6ED] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#202C43] hover:bg-[#FAF9F6] cursor-pointer"
            >
              {showFullDetails ? (
                <ChevronUp className="h-4 w-4 stroke-[1.75]" />
              ) : (
                <ChevronDown className="h-4 w-4 stroke-[1.75]" />
              )}
              <span>{showFullDetails ? 'Hide full breakdown' : 'Review the analysis'}</span>
            </button>
          </div>

          {showTrustedHelper && (
            <div className="rounded-md border border-[#E1E6ED] bg-[#FFFFFF] p-4 space-y-3">
              <p className="text-sm font-semibold text-[#202C43]">
                Send this message to a family member or friend you trust:
              </p>
              <p className="text-sm text-[#697586]">
                “{result.escapePlan.trustedPersonMessageTemplate}”
              </p>
              <button
                type="button"
                onClick={handleCopyTrusted}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#237A50] px-4 py-2 text-sm font-semibold text-[#FFFFFF] cursor-pointer"
              >
                {copiedTrusted ? (
                  <Check className="h-4 w-4 stroke-[1.75]" />
                ) : (
                  <Copy className="h-4 w-4 stroke-[1.75]" />
                )}
                <span>{copiedTrusted ? 'Copied!' : 'Copy Message for Trusted Person'}</span>
              </button>
            </div>
          )}
        </section>
      </article>

      {/* Optional Detailed Breakdown (Pressure Timeline & Risk Dimensions) */}
      {showFullDetails && (
        <div className="space-y-5">
          {result.pressureTimeline.length > 0 && (
            <section className="rounded-lg border border-[#E1E6ED] bg-[#FFFFFF] p-5 sm:p-6 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#3157A4]">
                  Pressure Timeline
                </p>
                <h3 className="text-base font-bold text-[#202C43] mt-0.5">
                  How the pressure builds step by step
                </h3>
              </div>

              <ol className="space-y-3 border-l-2 border-[#E1E6ED] pl-4">
                {result.pressureTimeline.map((stage, idx) => (
                  <li
                    key={idx}
                    className={`rounded-md border border-[#E1E6ED] p-3.5 space-y-1.5 ${
                      stage.stageKey === 'intervention_point'
                        ? 'bg-[#E5F5EC] border-l-4 border-l-[#237A50]'
                        : stage.stageKey === 'dangerous_request'
                          ? 'bg-[#FCEBEC] border-l-4 border-l-[#B42332]'
                          : 'bg-[#FAF9F6]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#202C43]">{stage.stageTitle}</span>
                      <span className="text-[11px] font-semibold uppercase text-[#697586]">
                        {stage.evidenceType === 'observed' ? 'Observed in message' : 'Safety action'}
                      </span>
                    </div>
                    <p className="text-sm text-[#202C43]">{stage.summary}</p>
                    {stage.evidenceQuote && (
                      <p className="text-xs text-[#697586] italic">“{stage.evidenceQuote}”</p>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section className="rounded-lg border border-[#E1E6ED] bg-[#FFFFFF] p-5 sm:p-6 space-y-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#3157A4]">
                Risk Areas Checked
              </p>
              <h3 className="text-base font-bold text-[#202C43] mt-0.5">
                Why this risk level was assigned
              </h3>
            </div>

            <div className="divide-y divide-[#E1E6ED] border-t border-[#E1E6ED]">
              {[
                result.riskDimensions.manipulationIntensity,
                result.riskDimensions.impersonationIndicators,
                result.riskDimensions.urgencyAndCoercion,
                result.riskDimensions.financialRisk,
                result.riskDimensions.personalDataExposure,
                result.riskDimensions.irreversibleActionRisk,
              ].map((dim) => {
                const labelText =
                  dim.level === 'critical'
                    ? 'Dangerous Action'
                    : dim.level === 'high'
                      ? 'High Risk'
                      : dim.level === 'moderate'
                        ? 'Suspicious'
                        : 'Low Concern';
                const badgeClass =
                  dim.level === 'critical' || dim.level === 'high'
                    ? 'bg-[#FCEBEC] text-[#B42332]'
                    : dim.level === 'moderate'
                      ? 'bg-[#E8EDFA] text-[#3157A4]'
                      : 'bg-[#E5F5EC] text-[#237A50]';

                return (
                  <div key={dim.label} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-[#202C43]">{dim.label}</p>
                      <p className="text-xs text-[#697586]">{dim.summary}</p>
                    </div>
                    <span
                      className={`self-start sm:self-center shrink-0 rounded px-2.5 py-1 text-xs font-bold ${badgeClass}`}
                    >
                      {labelText}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <ManipulationChainViz chain={result.manipulationChain} />

          <section className="rounded-lg border border-[#E1E6ED] bg-[#FFFFFF] p-5 sm:p-6 space-y-3">
            <h3 className="text-base font-bold text-[#202C43]">How to verify safely</h3>
            <ul className="space-y-2 text-sm text-[#697586] list-disc pl-5">
              {result.counterManipulation.verificationGuidance.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
            <p className="text-xs text-[#697586] pt-2 border-t border-[#E1E6ED]">
              {result.overallAssessment.confidenceNote}
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
