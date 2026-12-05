import type { ManipulationChainSummary } from '../types/analysis';

interface ManipulationChainVizProps {
  chain?: ManipulationChainSummary;
}

export function ManipulationChainViz({ chain }: ManipulationChainVizProps) {
  const steps = [
    {
      number: 1,
      label: 'Scammer Tactic',
      value: chain?.scammerTactic || 'Fake authority or urgent claim',
    },
    {
      number: 2,
      label: 'Pressure Used',
      value: chain?.psychologicalPressure || 'Fear, panic, or urgency',
    },
    {
      number: 3,
      label: 'Your Risk',
      value: chain?.victimRisk || 'Rushing a decision alone',
    },
    {
      number: 4,
      label: 'Dangerous Request',
      value: chain?.dangerousRequest || 'Send money or share an OTP',
    },
    {
      number: 5,
      label: 'How to Stop It',
      value: chain?.aiIntervention || 'Pause and refuse the request',
    },
    {
      number: 6,
      label: 'Safe Decision',
      value: chain?.safeDecision || 'Hang up and check an official number',
    },
  ];

  return (
    <section className="rounded-lg border border-[#E1E6ED] bg-[#FFFFFF] p-5 sm:p-6 space-y-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#3157A4]">
          Step-by-step pattern
        </p>
        <h3 className="text-base font-bold text-[#202C43] mt-0.5">
          How the scam tries to push you — and where to stop it
        </h3>
      </div>

      <ol className="divide-y divide-[#E1E6ED] border-t border-[#E1E6ED]">
        {steps.map((step) => (
          <li key={step.label} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 py-3">
            <span className="text-xs font-bold uppercase tracking-wide text-[#697586] sm:w-44 shrink-0">
              {step.number}. {step.label}
            </span>
            <span className="text-sm font-medium text-[#202C43]">{step.value}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
