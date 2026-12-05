import { useEffect, useState } from 'react';
import { Navbar, type AppView } from './components/Navbar';
import { LandingPage, type AnalyzeMode } from './components/LandingPage';
import { AnalysisWorkspace } from './components/AnalysisWorkspace';
import { AnalysisResults } from './components/AnalysisResults';
import { InteractiveDemo } from './components/InteractiveDemo';
import { ScamEscapeMode } from './components/ScamEscapeMode';
import { HistoryView } from './components/HistoryView';
import type { HistoryEntry, ScamAnalysisResult } from './types/analysis';
import { fetchHealth, type HealthStatus } from './utils/api';
import { clearHistory, getHistory, saveHistoryEntry } from './utils/storage';

export function App() {
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [previousView, setPreviousView] = useState<AppView>('landing');
  const [analyzeMode, setAnalyzeMode] = useState<AnalyzeMode>('message');
  const [activeResult, setActiveResult] = useState<ScamAnalysisResult | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>(() => getHistory());
  const [health, setHealth] = useState<HealthStatus>({
    ok: true,
    geminiConfigured: false,
    activeEngine: 'rules',
    model: 'gemini-2.5-flash',
  });

  useEffect(() => {
    fetchHealth().then(setHealth);
  }, []);

  const navigate = (next: AppView) => {
    if (next !== currentView) {
      setPreviousView(currentView);
      setCurrentView(next);
      window.scrollTo({ top: 0 });
    }
  };

  const handleStartAnalyze = (mode: AnalyzeMode) => {
    setAnalyzeMode(mode);
    navigate('analyze');
  };

  const handleAnalysisComplete = (result: ScamAnalysisResult, snippet: string) => {
    setActiveResult(result);
    setHistory(saveHistoryEntry(result, snippet));
    navigate('results');
  };

  const handleSelectHistory = (result: ScamAnalysisResult) => {
    setActiveResult(result);
    navigate('results');
  };

  const handleClearHistory = () => {
    setHistory(clearHistory());
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#202C43] flex flex-col">
      <Navbar
        currentView={currentView}
        onNavigate={navigate}
        hasResults={Boolean(activeResult)}
        historyCount={history.length}
        health={health}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-6 pb-24 md:pb-12 sm:px-6">
        {currentView === 'landing' && (
          <LandingPage
            onNavigate={navigate}
            onStartAnalyze={handleStartAnalyze}
          />
        )}

        {currentView === 'analyze' && (
          <AnalysisWorkspace
            health={health}
            initialMode={analyzeMode}
            onAnalysisComplete={handleAnalysisComplete}
            onEnterEscapeMode={() => navigate('escape')}
          />
        )}

        {currentView === 'results' && activeResult && (
          <AnalysisResults
            result={activeResult}
            onEnterEscapeMode={() => navigate('escape')}
            onAnalyzeAnother={() => handleStartAnalyze('message')}
          />
        )}

        {currentView === 'demo' && (
          <InteractiveDemo onDemoComplete={handleAnalysisComplete} />
        )}

        {currentView === 'escape' && (
          <ScamEscapeMode
            activeResult={activeResult}
            onBack={() => navigate(previousView === 'escape' ? 'landing' : previousView)}
            onCheckMessage={() => handleStartAnalyze('message')}
          />
        )}

        {currentView === 'history' && (
          <HistoryView
            entries={history}
            onSelectResult={handleSelectHistory}
            onClearHistory={handleClearHistory}
            onStartNew={() => handleStartAnalyze('message')}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-[#E1E6ED] bg-[#FFFFFF] py-4 text-xs text-[#697586]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 flex items-center justify-between gap-4">
          <span>TRUSTBREAK AI — Detect the Hook. Break the Pressure. Stop the Scam.</span>
          <span>For cybercrime help in India, dial 1930 or visit cybercrime.gov.in</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
