import { useEffect, useState } from 'react';
import { Play, Loader2, Info, AlertCircle } from 'lucide-react';
import type { ScamAnalysisResult } from '../types/analysis';
import { analyzeSubmission, fetchDemoScenarios, type DemoScenarioSummary } from '../utils/api';

interface InteractiveDemoProps {
  onDemoComplete: (result: ScamAnalysisResult, snippet: string) => void;
}

export function InteractiveDemo({ onDemoComplete }: InteractiveDemoProps) {
  const [scenarios, setScenarios] = useState<DemoScenarioSummary[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [runningId, setRunningId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDemoScenarios()
      .then((list) => setScenarios(list))
      .catch(() => setError('Could not load example scenarios from server.'))
      .finally(() => setLoadingList(false));
  }, []);

  const handleRunDemo = async (scenario: DemoScenarioSummary) => {
    setError(null);
    setRunningId(scenario.id);
    try {
      const result = await analyzeSubmission({
        channel: scenario.channel,
        content: scenario.sampleContent,
        demoScenarioId: scenario.id,
      });
      onDemoComplete(result, scenario.title);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Example check failed.');
    } finally {
      setRunningId(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-10">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#202C43]">
          Try a Scam Example (Fictional)
        </h1>
        <p className="text-sm sm:text-base text-[#697586]">
          Tap any example below to see how TRUSTBREAK AI spots pressure tactics and shows you what
          to do next.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-[#E1E6ED] border-l-4 border-l-[#B42332] bg-[#FCEBEC] p-4 flex items-center gap-3 text-sm text-[#B42332]">
          <AlertCircle className="h-5 w-5 shrink-0 stroke-[1.75]" />
          <span>{error}</span>
        </div>
      )}

      {loadingList ? (
        <div className="rounded-lg border border-[#E1E6ED] bg-[#FFFFFF] p-8 flex items-center justify-center gap-3 text-[#3157A4]">
          <Loader2 className="h-5 w-5 animate-spin stroke-[1.75]" />
          <span>Loading examples...</span>
        </div>
      ) : (
        <div className="divide-y divide-[#E1E6ED] rounded-lg border border-[#E1E6ED] bg-[#FFFFFF] overflow-hidden">
          {scenarios.map((scenario) => {
            const isRunning = runningId === scenario.id;
            return (
              <div key={scenario.id} className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded border border-[#E1E6ED] bg-[#FCEBEC] px-2 py-0.5 text-xs font-bold uppercase text-[#B42332]">
                        {scenario.badge}
                      </span>
                      <span className="rounded border border-[#E1E6ED] bg-[#FAF9F6] px-2 py-0.5 text-xs font-semibold uppercase text-[#697586]">
                        Fictional • {scenario.channel}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-[#202C43]">{scenario.title}</h2>
                    <p className="text-sm text-[#697586]">{scenario.subtitle}</p>
                  </div>

                  <button
                    type="button"
                    disabled={runningId !== null}
                    onClick={() => handleRunDemo(scenario)}
                    className="w-full sm:w-auto shrink-0 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#3157A4] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#274685] disabled:opacity-60 cursor-pointer"
                  >
                    {isRunning ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin stroke-[1.75]" />
                        <span>Checking...</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 stroke-[1.75]" />
                        <span>Check This Example</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="rounded-md border border-[#E1E6ED] bg-[#FAF9F6] p-3.5 text-sm text-[#202C43] whitespace-pre-wrap leading-relaxed">
                  {scenario.sampleContent}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="rounded-lg border border-[#E1E6ED] bg-[#EEF4FA] p-4 flex items-start gap-3 text-sm text-[#697586]">
        <Info className="h-5 w-5 text-[#3157A4] shrink-0 mt-0.5 stroke-[1.75]" />
        <p>
          All examples above are fictional simulations for safety education. You can also open{' '}
          <strong className="text-[#202C43]">Emergency Mode</strong> at any time from the top bar.
        </p>
      </div>
    </div>
  );
}
