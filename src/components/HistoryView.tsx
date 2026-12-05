import { History, Trash2, ArrowRight } from 'lucide-react';
import type { HistoryEntry, ScamAnalysisResult } from '../types/analysis';
import { RiskBadge } from './RiskBadge';

interface HistoryViewProps {
  entries: HistoryEntry[];
  onSelectResult: (result: ScamAnalysisResult) => void;
  onClearHistory: () => void;
  onStartNew: () => void;
}

export function HistoryView({
  entries,
  onSelectResult,
  onClearHistory,
  onStartNew,
}: HistoryViewProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#3157A4]">
            Saved on this device
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#202C43]">Recent Checks</h1>
        </div>

        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#E1E6ED] bg-[#FCEBEC] px-4 py-2 text-sm font-semibold text-[#B42332] hover:bg-[#B42332] hover:text-[#FFFFFF] cursor-pointer"
          >
            <Trash2 className="h-4 w-4 stroke-[1.75]" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="rounded-lg border border-[#E1E6ED] bg-[#FFFFFF] p-8 sm:p-10 text-center space-y-4">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-[#E1E6ED] bg-[#EEF4FA] text-[#3157A4]">
            <History className="h-5 w-5 stroke-[1.75]" />
          </div>
          <h2 className="text-lg font-bold text-[#202C43]">No Saved Checks Yet</h2>
          <p className="text-sm text-[#697586] max-w-md mx-auto">
            Your recent checks are saved locally on this device so you can review them later.
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#3157A4] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#274685] cursor-pointer"
          >
            <span>Check a Message</span>
            <ArrowRight className="h-4 w-4 stroke-[1.75]" />
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E1E6ED] rounded-lg border border-[#E1E6ED] bg-[#FFFFFF] overflow-hidden">
          {entries.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => onSelectResult(entry.result)}
              className="w-full text-left p-5 hover:bg-[#EEF4FA] flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <RiskBadge level={entry.riskLevel} size="sm" />
                  <span className="rounded border border-[#E1E6ED] bg-[#FAF9F6] px-2 py-0.5 text-xs font-semibold uppercase text-[#697586]">
                    {entry.channel}
                  </span>
                  {entry.isFictionalDemo && (
                    <span className="rounded border border-[#E1E6ED] bg-[#FAF9F6] px-2 py-0.5 text-xs font-medium text-[#697586]">
                      Example
                    </span>
                  )}
                  <span className="text-xs text-[#697586]">
                    {new Date(entry.analyzedAt).toLocaleString()}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#202C43]">{entry.headline}</h3>
                <p className="text-sm text-[#697586] truncate">{entry.snippet}</p>
              </div>

              <div className="shrink-0 inline-flex items-center gap-1.5 text-sm font-semibold text-[#3157A4]">
                <span>View Report</span>
                <ArrowRight className="h-4 w-4 stroke-[1.75]" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
