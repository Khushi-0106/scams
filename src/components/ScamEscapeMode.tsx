import { useState } from 'react';
import {
  OctagonAlert,
  ShieldCheck,
  Users,
  Copy,
  Check,
  ArrowLeft,
  MessageSquareText,
  Info,
} from 'lucide-react';
import type { ScamAnalysisResult } from '../types/analysis';

interface ScamEscapeModeProps {
  activeResult: ScamAnalysisResult | null;
  onBack: () => void;
  onCheckMessage: () => void;
}

const SAFETY_INSTRUCTIONS = [
  "Don't send money while someone is pressuring you.",
  "Don't share OTPs, passwords, PINs, or banking information.",
  "Don't install unknown apps because someone told you to.",
  "Don't share your screen with an unverified person.",
  'If someone is threatening or pressuring you, end the interaction safely.',
  'Verify their claims independently using an official contact.',
  'Ask someone you trust for help if you feel frightened or confused.',
];

export function ScamEscapeMode({
  activeResult,
  onBack,
  onCheckMessage,
}: ScamEscapeModeProps) {
  const [copied, setCopied] = useState(false);

  const trustedPersonTemplate =
    activeResult?.escapePlan?.trustedPersonMessageTemplate ||
    'Hi, someone is pressuring me on a call or message to send money or share personal details. Can you please call me or help me check this before I do anything?';

  const handleCopyTrustedMsg = async () => {
    try {
      await navigator.clipboard.writeText(trustedPersonTemplate);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#E1E6ED] bg-[#FFFFFF] px-3.5 py-2 text-sm font-semibold text-[#202C43] hover:bg-[#EEF4FA] cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4 stroke-[1.75]" />
        <span>Back</span>
      </button>

      {/* Calm, clear STOP Hero */}
      <section className="rounded-lg border border-[#E1E6ED] border-l-4 border-l-[#B42332] bg-[#FCEBEC] p-5 sm:p-7 space-y-4">
        <div className="inline-flex items-center gap-2 rounded bg-[#B42332] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FFFFFF]">
          <OctagonAlert className="h-4 w-4 stroke-[1.75]" />
          <span>Emergency Safety Mode</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#202C43] leading-snug">
          STOP. DON&apos;T DO ANYTHING YET.
        </h1>

        <p className="text-base sm:text-lg font-semibold text-[#3157A4]">
          Pause. You don&apos;t have to act right now.
        </p>

        <p className="text-base text-[#202C43] leading-relaxed">
          Take a slow breath. Real police, banks, and government offices will never punish you for
          pausing to verify.
        </p>

        {activeResult && (
          <div className="rounded-md border border-[#E1E6ED] bg-[#FFFFFF] p-4 space-y-2 text-sm text-[#202C43]">
            <div>
              <span className="font-bold text-[#B42332]">Current situation: </span>
              <span>{activeResult.overallAssessment.headline}</span>
            </div>
            <p className="text-[#697586]">{activeResult.escapePlan.immediateStopWarning}</p>
          </div>
        )}

        <button
          type="button"
          onClick={onCheckMessage}
          className="w-full sm:w-auto inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#3157A4] px-5 py-3 text-sm font-bold text-[#FFFFFF] hover:bg-[#274685] cursor-pointer"
        >
          <MessageSquareText className="h-4 w-4 shrink-0 stroke-[1.75]" />
          <span>HELP ME CHECK WHAT THEY&apos;RE SAYING</span>
        </button>
      </section>

      {/* 7 Simple Safety Instructions (Single clean list, not 7 separate cards) */}
      <section className="rounded-lg border border-[#E1E6ED] bg-[#FFFFFF] p-5 sm:p-7 space-y-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[#237A50] shrink-0 stroke-[1.75]" />
          <h2 className="text-lg font-bold text-[#202C43]">Follow these 7 calm safety rules</h2>
        </div>

        <ol className="divide-y divide-[#E1E6ED] border-t border-[#E1E6ED]">
          {SAFETY_INSTRUCTIONS.map((rule, index) => (
            <li key={index} className="flex items-start gap-3.5 py-3.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#E5F5EC] text-xs font-bold text-[#237A50] mt-0.5">
                {index + 1}
              </span>
              <span className="text-base text-[#202C43] leading-snug">{rule}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Ask Someone You Trust */}
      <section className="rounded-lg border border-[#E1E6ED] bg-[#EEF4FA] p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Users className="h-5 w-5 text-[#3157A4] shrink-0 mt-0.5 stroke-[1.75]" />
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#202C43]">Ask someone you trust for help</h2>
            <p className="text-sm text-[#697586]">
              Scammers try to keep you alone and secret. Copy this message and send it to a family
              member or friend right now:
            </p>
          </div>
        </div>

        <div className="rounded-md border border-[#E1E6ED] bg-[#FFFFFF] p-4 text-sm sm:text-base text-[#202C43]">
          “{trustedPersonTemplate}”
        </div>

        <button
          type="button"
          onClick={handleCopyTrustedMsg}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#3157A4] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#274685] cursor-pointer"
        >
          {copied ? <Check className="h-4 w-4 stroke-[1.75]" /> : <Copy className="h-4 w-4 stroke-[1.75]" />}
          <span>{copied ? 'Copied! Send to someone you trust' : 'Copy Message for Trusted Person'}</span>
        </button>
      </section>

      {/* Honest Scope Disclaimer */}
      <div className="rounded-lg border border-[#E1E6ED] bg-[#FFFFFF] p-4 flex items-start gap-3 text-sm text-[#697586]">
        <Info className="h-5 w-5 text-[#3157A4] shrink-0 mt-0.5 stroke-[1.75]" />
        <p>
          TRUSTBREAK AI provides calm guidance on this screen. It cannot automatically intercept
          phone calls, read WhatsApp messages, or freeze bank accounts. For cybercrime help in
          India, dial <strong className="text-[#202C43]">1930</strong> or visit{' '}
          <strong className="text-[#202C43]">cybercrime.gov.in</strong>.
        </p>
      </div>
    </div>
  );
}
