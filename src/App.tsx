import { useCallback, useEffect, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { ExamSetupView } from './components/ExamSetupView';
import { FormulaSheetModal } from './components/FormulaSheetModal';
import { MistakesView } from './components/MistakesView';
import { PracticeSetupView } from './components/PracticeSetupView';
import { ProgressSettingsView } from './components/ProgressSettingsView';
import { QuizSessionView } from './components/QuizSessionView';
import { SessionSummaryView } from './components/SessionSummaryView';
import { TopBar } from './components/TopBar';
import { buildQuestionSet, recordSessionOutcome } from './services/mathEngine';
import {
  clearProgress,
  loadProgress,
  loadSettings,
  saveProgress,
  saveSettings,
} from './services/storage';
import {
  ActiveSessionConfig,
  AnswerRecord,
  AppTab,
  Question,
  SessionMode,
  SessionSummary,
  UserProgress,
  UserSettings,
} from './types/math';

interface ActiveSessionState {
  config: ActiveSessionConfig;
  questions: Question[];
}

export default function App() {
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.PRACTICE);
  const [activeSession, setActiveSession] = useState<ActiveSessionState | null>(null);
  const [sessionSummary, setSessionSummary] = useState<SessionSummary | null>(null);
  const [formulaModalOpen, setFormulaModalOpen] = useState(false);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveSettings(settings);
  }, [settings]);

  const handleUpdateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleDarkMode = useCallback(() => {
    setSettings((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const handleStartSession = useCallback(
    (config: ActiveSessionConfig) => {
      const questions = buildQuestionSet(config, progress);
      if (questions.length === 0) return;
      setFormulaModalOpen(false);
      setSessionSummary(null);
      setActiveSession({ config, questions });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [progress]
  );

  const handleCompleteSession = useCallback(
    (answers: AnswerRecord[], totalElapsedSeconds: number) => {
      if (!activeSession) return;
      const { nextProgress, summary } = recordSessionOutcome(
        progress,
        activeSession.config,
        activeSession.questions,
        answers,
        totalElapsedSeconds
      );
      setProgress(nextProgress);
      saveProgress(nextProgress);
      setActiveSession(null);
      setSessionSummary(summary);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeSession, progress]
  );

  const handleSelectTab = useCallback((tab: AppTab) => {
    setSessionSummary(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleResetProgress = useCallback(() => {
    const fresh = clearProgress();
    setProgress(fresh);
  }, []);

  const mistakeCount = Object.keys(progress.mistakes).length;
  const inExam = activeSession?.config.mode === SessionMode.EXAM;

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <TopBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        mistakeCount={mistakeCount}
        darkMode={settings.darkMode}
        onToggleDarkMode={handleToggleDarkMode}
        inSession={Boolean(activeSession)}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-8 pb-24 md:pb-12">
        {activeSession ? (
          <QuizSessionView
            config={activeSession.config}
            questions={activeSession.questions}
            settings={settings}
            onComplete={handleCompleteSession}
            onCancel={() => setActiveSession(null)}
            onOpenFormulas={() => {
              if (!inExam) setFormulaModalOpen(true);
            }}
          />
        ) : sessionSummary ? (
          <SessionSummaryView
            summary={sessionSummary}
            progress={progress}
            darkMode={settings.darkMode}
            onBackToHome={() => setSessionSummary(null)}
            onRetrySame={() => handleStartSession(sessionSummary.config)}
          />
        ) : activeTab === AppTab.PRACTICE ? (
          <PracticeSetupView
            progress={progress}
            settings={settings}
            onStartSession={handleStartSession}
            onOpenFormulas={() => setFormulaModalOpen(true)}
            onGoToMistakes={() => handleSelectTab(AppTab.MISTAKES)}
          />
        ) : activeTab === AppTab.EXAM ? (
          <ExamSetupView progress={progress} onStartExam={handleStartSession} />
        ) : activeTab === AppTab.MISTAKES ? (
          <MistakesView
            progress={progress}
            onStartMistakeReview={handleStartSession}
            onGoToPractice={() => handleSelectTab(AppTab.PRACTICE)}
          />
        ) : (
          <ProgressSettingsView
            progress={progress}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      {!activeSession && (
        <BottomNav
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          mistakeCount={mistakeCount}
        />
      )}

      {!inExam && (
        <FormulaSheetModal
          open={formulaModalOpen}
          onClose={() => setFormulaModalOpen(false)}
        />
      )}
    </div>
  );
}
