import {
  ShieldAlert,
  ShieldCheck,
  Search,
  PlayCircle,
  History,
  Home,
  OctagonAlert,
} from 'lucide-react';
import type { HealthStatus } from '../utils/api';

export type AppView = 'landing' | 'analyze' | 'results' | 'demo' | 'escape' | 'history';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  hasResults: boolean;
  historyCount: number;
  health: HealthStatus;
}

export function Navbar({
  currentView,
  onNavigate,
  hasResults,
  historyCount,
  health,
}: NavbarProps) {
  const navItems: {
    id: AppView;
    label: string;
    shortLabel: string;
    icon: typeof Home;
    hidden?: boolean;
  }[] = [
    { id: 'landing', label: 'Home', shortLabel: 'Home', icon: Home },
    { id: 'analyze', label: 'Check', shortLabel: 'Check', icon: Search },
    { id: 'results', label: 'Results', shortLabel: 'Results', icon: ShieldCheck, hidden: !hasResults },
    { id: 'demo', label: 'Examples', shortLabel: 'Examples', icon: PlayCircle },
    {
      id: 'history',
      label: `History${historyCount > 0 ? ` (${historyCount})` : ''}`,
      shortLabel: historyCount > 0 ? `History (${historyCount})` : 'History',
      icon: History,
    },
  ];

  const visibleItems = navItems.filter((item) => !item.hidden);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#E1E6ED] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="flex min-h-[44px] items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E1E6ED] bg-[#EEF4FA] text-[#3157A4]">
              <ShieldAlert className="h-5 w-5 stroke-[1.75]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-[#202C43] truncate">
                  TRUSTBREAK AI
                </span>
                <span className="hidden lg:inline-block rounded border border-[#E1E6ED] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#697586]">
                  {health.activeEngine === 'ai' ? 'AI + Rules' : 'Offline Rules'}
                </span>
              </div>
              <p className="hidden sm:block text-xs text-[#697586] truncate">
                Personal Scam Safety Assistant
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {visibleItems.map((item) => {
              const active = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`inline-flex min-h-[40px] items-center rounded-md px-3 py-1.5 text-sm font-semibold cursor-pointer whitespace-nowrap border ${
                    active
                      ? 'border-[#E8EDFA] bg-[#E8EDFA] text-[#3157A4]'
                      : 'border-transparent text-[#202C43] hover:bg-[#FAF9F6]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Always-accessible Emergency Button */}
          <button
            type="button"
            onClick={() => onNavigate('escape')}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-md px-3.5 py-2 text-sm font-semibold cursor-pointer whitespace-nowrap border ${
              currentView === 'escape'
                ? 'border-[#B42332] bg-[#B42332] text-[#FFFFFF]'
                : 'border-[#B42332]/30 bg-[#FCEBEC] text-[#B42332] hover:bg-[#B42332] hover:text-[#FFFFFF]'
            }`}
          >
            <OctagonAlert className="h-4 w-4 shrink-0 stroke-[1.75]" />
            <span className="hidden sm:inline">Emergency Mode</span>
            <span className="sm:hidden">STOP</span>
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#E1E6ED] bg-[#FFFFFF] md:hidden"
      >
        <div
          className={`grid ${
            visibleItems.length === 5 ? 'grid-cols-5' : 'grid-cols-4'
          } mx-auto max-w-lg px-1 py-1`}
        >
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-md px-1 py-1 text-[11px] font-semibold cursor-pointer ${
                  active ? 'text-[#3157A4] bg-[#EEF4FA]' : 'text-[#697586] hover:text-[#202C43]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 stroke-[1.75]" />
                <span className="truncate max-w-full">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
