import {
  OctagonAlert,
  MessageSquareText,
  PhoneCall,
  PlayCircle,
  ArrowRight,
  Lock,
} from 'lucide-react';
import type { AppView } from './Navbar';

export type AnalyzeMode = 'message' | 'caller';

interface LandingPageProps {
  onNavigate: (view: AppView) => void;
  onStartAnalyze: (mode: AnalyzeMode) => void;
}

export function LandingPage({ onNavigate, onStartAnalyze }: LandingPageProps) {
  return (
    <div className="space-y-8 pb-8">
      {/* Main Editorial Safety Panel */}
      <section className="rounded-lg border border-[#E1E6ED] bg-[#FFFFFF] p-5 sm:p-8 space-y-6">
        <div className="space-y-2.5 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#3157A4]">
            Personal Scam Safety Assistant
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#202C43] leading-snug">
            Think someone is trying to scam you?
          </h1>
          <p className="text-base text-[#697586] leading-relaxed">
            Don&apos;t panic. Tell us what they&apos;re saying, and we&apos;ll help you understand
            what&apos;s happening and what to do next.
          </p>
        </div>

        {/* Three Large Primary Actions */}
        <div className="divide-y divide-[#E1E6ED] rounded-lg border border-[#E1E6ED] overflow-hidden">
          {/* Action A */}
          <button
            type="button"
            onClick={() => onNavigate('escape')}
            className="w-full min-h-[72px] bg-[#FCEBEC] hover:bg-[#f9dcde] p-4 sm:p-5 text-left flex items-center justify-between gap-4 cursor-pointer"
          >
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#B42332] text-[#FFFFFF]">
                <OctagonAlert className="h-5 w-5 stroke-[1.75]" />
              </div>
              <div className="space-y-0.5">
                <span className="block text-base font-bold text-[#B42332]">
                  I&apos;M BEING SCAMMED RIGHT NOW
                </span>
                <span className="block text-sm text-[#202C43]">
                  Open Emergency Safety Mode for calm, immediate steps to protect yourself.
                </span>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-[#B42332]" />
          </button>

          {/* Action B */}
          <button
            type="button"
            onClick={() => onStartAnalyze('message')}
            className="w-full min-h-[72px] bg-[#FFFFFF] hover:bg-[#EEF4FA] p-4 sm:p-5 text-left flex items-center justify-between gap-4 cursor-pointer"
          >
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#3157A4] text-[#FFFFFF]">
                <MessageSquareText className="h-5 w-5 stroke-[1.75]" />
              </div>
              <div className="space-y-0.5">
                <span className="block text-base font-bold text-[#202C43]">
                  CHECK A MESSAGE OR SCREENSHOT
                </span>
                <span className="block text-sm text-[#697586]">
                  Paste a WhatsApp message, SMS, email, or upload a screenshot to check it.
                </span>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-[#3157A4]" />
          </button>

          {/* Action C */}
          <button
            type="button"
            onClick={() => onStartAnalyze('caller')}
            className="w-full min-h-[72px] bg-[#FFFFFF] hover:bg-[#EEF4FA] p-4 sm:p-5 text-left flex items-center justify-between gap-4 cursor-pointer"
          >
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E1E6ED] bg-[#E8EDFA] text-[#3157A4]">
                <PhoneCall className="h-5 w-5 stroke-[1.75]" />
              </div>
              <div className="space-y-0.5">
                <span className="block text-base font-bold text-[#202C43]">
                  SOMEONE IS CALLING OR TALKING TO ME
                </span>
                <span className="block text-sm text-[#697586]">
                  Pick what is happening or describe what the caller is saying.
                </span>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-[#3157A4]" />
          </button>
        </div>

        {/* Try a Scam Example + Privacy note */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('demo')}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-[#E1E6ED] bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-[#3157A4] hover:bg-[#EEF4FA] cursor-pointer"
          >
            <PlayCircle className="h-4 w-4 stroke-[1.75]" />
            <span>TRY A SCAM EXAMPLE</span>
          </button>

          <div className="flex items-center gap-2 text-xs sm:text-sm text-[#697586]">
            <Lock className="h-4 w-4 text-[#237A50] shrink-0 stroke-[1.75]" />
            <span>No account needed. Works even without an AI key.</span>
          </div>
        </div>
      </section>

      {/* Clean Editorial How-It-Works Strip (no repetitive card grid) */}
      <section className="rounded-lg border border-[#E1E6ED] bg-[#EEF4FA] p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-6">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[#3157A4]">
              1. Spot the Hook
            </p>
            <h2 className="text-sm font-bold text-[#202C43]">See the pressure tactics</h2>
            <p className="text-sm text-[#697586]">
              Scammers use fear, urgency, fake authority, or secrecy so you act before thinking.
            </p>
          </div>

          <div className="space-y-1 sm:border-l sm:border-[#E1E6ED] sm:pl-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#3157A4]">
              2. Break the Pressure
            </p>
            <h2 className="text-sm font-bold text-[#202C43]">Understand what they want</h2>
            <p className="text-sm text-[#697586]">
              We highlight the dangerous request—like sending money, sharing an OTP, or installing
              an app.
            </p>
          </div>

          <div className="space-y-1 sm:border-l sm:border-[#E1E6ED] sm:pl-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#237A50]">
              3. Stop the Scam
            </p>
            <h2 className="text-sm font-bold text-[#202C43]">Know what to do next</h2>
            <p className="text-sm text-[#697586]">
              Get calm, numbered steps, a safe reply you can copy, and an easy way to ask someone
              you trust.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
