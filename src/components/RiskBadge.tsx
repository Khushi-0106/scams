import { OctagonAlert, AlertTriangle, Info, CheckCircle2 } from 'lucide-react';
import type { RiskLevel } from '../types/analysis';

export function getRiskStyle(level: RiskLevel): {
  bg: string;
  border: string;
  text: string;
  bar: string;
  Icon: typeof OctagonAlert;
} {
  switch (level) {
    case 'CRITICAL ACTION RISK':
    case 'HIGH':
    case 'HIGH RISK':
      return {
        bg: 'bg-[#FCEBEC]',
        border: 'border-[#B42332]/30',
        text: 'text-[#B42332]',
        bar: 'bg-[#B42332]',
        Icon: level === 'CRITICAL ACTION RISK' ? OctagonAlert : AlertTriangle,
      };
    case 'MEDIUM':
    case 'SUSPICIOUS':
      return {
        bg: 'bg-[#E8EDFA]',
        border: 'border-[#3157A4]/30',
        text: 'text-[#3157A4]',
        bar: 'bg-[#3157A4]',
        Icon: Info,
      };
    case 'LOW':
    case 'LOW CONCERN':
      return {
        bg: 'bg-[#E5F5EC]',
        border: 'border-[#237A50]/30',
        text: 'text-[#237A50]',
        bar: 'bg-[#237A50]',
        Icon: CheckCircle2,
      };
    case 'INCONCLUSIVE':
    default:
      return {
        bg: 'bg-[#EEF4FA]',
        border: 'border-[#E1E6ED]',
        text: 'text-[#202C43]',
        bar: 'bg-[#3157A4]',
        Icon: Info,
      };
  }
}

export function getDimensionBarColor(level: 'low' | 'moderate' | 'high' | 'critical'): string {
  switch (level) {
    case 'critical':
    case 'high':
      return 'bg-[#B42332]';
    case 'moderate':
      return 'bg-[#3157A4]';
    case 'low':
    default:
      return 'bg-[#237A50]';
  }
}

export function RiskBadge({ level, size = 'md' }: { level: RiskLevel; size?: 'sm' | 'md' | 'lg' }) {
  const s = getRiskStyle(level);
  const Icon = s.Icon;
  const padding =
    size === 'lg'
      ? 'px-3 py-1 text-xs'
      : size === 'sm'
        ? 'px-2 py-0.5 text-[11px]'
        : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border font-bold uppercase tracking-wide ${s.bg} ${s.border} ${s.text} ${padding}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0 stroke-[1.75]" />
      <span>{level}</span>
    </span>
  );
}
