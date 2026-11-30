import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { ExamSetupView } from './components/ExamSetupView';
import { LessonPrompt } from './components/LessonPrompt';
import { LessonsModal, LessonView } from './components/LessonsModal';
import { FormulaSheetModal } from './components/FormulaSheetModal';
import { MistakesView } from './components/MistakesView';
import { PracticeSetupView } from './components/PracticeSetupView';
import { ProgressSettingsView } from './components/ProgressSettingsView';
import { QuizSessionView } from './components/QuizSessionView';
import { SessionSummaryView } from './components/SessionSummaryView';
import { TopBar } from './components/TopBar';
import { CoachMarkTour } from './components/CoachMarkTour';
import { VersionModal } from './components/VersionModal';
import { LATEST_NEWS_ID, WhatsNewModal } from './components/WhatsNewModal';
import { useNotifyAppReady, useOtaUpdate } from './ota/useOtaUpdate';
import {
  buildQuestionSet,
  getOpenMistakesByTopic,
  LESSON_PROMPT_THRESHOLD,
  pickLessonPrompt,
  recordSessionOutcome,
} from './services/mathEngine';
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
  MathTopic,
  Question,
  SessionMode,
  SessionSummary,
  TimerMode,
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
  const [lessonView, setLessonView] = useState<LessonView | null>(null);
  const [versionOpen, setVersionOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(() => !loadSettings().hasCompletedTutorial);

  useNotifyAppReady();
  const ota = useOtaUpdate(true, settings.betaChannel);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveSettings(settings);
    if (Capacitor.isNativePlatform()) {
      root.classList.add('capacitor-native');
      StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
      StatusBar.setStyle({ style: settings.darkMode ? Style.Dark : Style.Light }).catch(() => {});
      StatusBar.setBackgroundColor({ color: settings.darkMode ? '#0F172A' : '#FFFFFF' }).catch(() => {});
    }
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

  const handleCloseTutorial = useCallback(() => {
    setTutorialOpen(false);
    setSettings((prev) =>
      prev.hasCompletedTutorial && prev.lastSeenNewsId
        ? prev
        : { ...prev, hasCompletedTutorial: true, lastSeenNewsId: prev.lastSeenNewsId ?? LATEST_NEWS_ID }
    );
  }, []);

  const handleCloseNews = useCallback(() => {
    setSettings((prev) => ({ ...prev, lastSeenNewsId: LATEST_NEWS_ID }));
  }, []);

  const handleOpenTutorialFromNews = useCallback(() => {
    handleCloseNews();
    setActiveTab(AppTab.PRACTICE);
    setSessionSummary(null);
    setTutorialOpen(true);
  }, [handleCloseNews]);

  const openMistakesByTopic = getOpenMistakesByTopic(progress);
  const promptTopic = pickLessonPrompt(progress, settings.lessonPromptDismissed);

  // Forget a dismissal once the topic is back under the threshold, so the suggestion can return later.
  useEffect(() => {
    const stale = (Object.keys(settings.lessonPromptDismissed) as MathTopic[]).filter(
      (t) => openMistakesByTopic[t] < LESSON_PROMPT_THRESHOLD
    );
    if (stale.length === 0) return;
    setSettings((prev) => {
      const next = { ...prev.lessonPromptDismissed };
      for (const t of stale) delete next[t];
      return { ...prev, lessonPromptDismissed: next };
    });
  }, [progress, settings.lessonPromptDismissed]); // eslint-disable-line react-hooks/exhaustive-deps

  const dismissLessonPrompt = useCallback(
    (topic: MathTopic) => {
      setSettings((prev) => ({
        ...prev,
        lessonPromptDismissed: { ...prev.lessonPromptDismissed, [topic]: openMistakesByTopic[topic] },
      }));
    },
    [openMistakesByTopic]
  );

  const handleOpenLessons = useCallback((view: LessonView = 'list') => {
    setFormulaModalOpen(false);
    setLessonView(view);
  }, []);

  const handlePracticeTopic = useCallback(
    (topic: MathTopic) => {
      setLessonView(null);
      setActiveTab(AppTab.PRACTICE);
      handleStartSession({
        mode: SessionMode.PRACTICE,
        tier: 'mixed',
        topic,
        questionCount: 10,
        timerMode: TimerMode.OFF,
        timerDurationSeconds: 0,
      });
    },
    [handleStartSession]
  );

  const mistakeCount = Object.keys(progress.mistakes).length;
  const inExam = activeSession?.config.mode === SessionMode.EXAM;

  // Existing users who finished the tutorial see "what's new" once per new entry.
  const newsOpen =
    settings.hasCompletedTutorial &&
    settings.lastSeenNewsId !== LATEST_NEWS_ID &&
    !tutorialOpen &&
    !activeSession;

  // Android hardware back button: close the top-most layer, only exit from the home screen.
  const backStateRef = useRef({} as Record<string, unknown>);
  backStateRef.current = {
    versionOpen,
    tutorialOpen,
    newsOpen,
    formulaModalOpen,
    lessonView,
    inSession: Boolean(activeSession),
    hasSummary: Boolean(sessionSummary),
    activeTab,
  };
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const listener = CapacitorApp.addListener('backButton', () => {
      const s = backStateRef.current;
      if (s.versionOpen) setVersionOpen(false);
      else if (s.tutorialOpen) handleCloseTutorial();
      else if (s.newsOpen) handleCloseNews();
      else if (s.lessonView && s.lessonView !== 'list') setLessonView('list');
      else if (s.lessonView) setLessonView(null);
      else if (s.formulaModalOpen) setFormulaModalOpen(false);
      else if (s.inSession) window.dispatchEvent(new Event('meimad:back'));
      else if (s.hasSummary) setSessionSummary(null);
      else if (s.activeTab !== AppTab.PRACTICE) setActiveTab(AppTab.PRACTICE);
      else CapacitorApp.exitApp();
    });
    return () => {
      listener.then((l) => l.remove()).catch(() => {});
    };
  }, [handleCloseTutorial, handleCloseNews]);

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
        {!activeSession && promptTopic && (activeTab === AppTab.PRACTICE || sessionSummary) && (
          <LessonPrompt
            topic={promptTopic}
            openMistakes={openMistakesByTopic[promptTopic]}
            onOpenLesson={() => {
              dismissLessonPrompt(promptTopic);
              handleOpenLessons(promptTopic);
            }}
            onDismiss={() => dismissLessonPrompt(promptTopic)}
          />
        )}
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
            onOpenLessons={() => handleOpenLessons('list')}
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
            onOpenVersion={() => setVersionOpen(true)}
            onOpenTutorial={() => {
              setActiveTab(AppTab.PRACTICE);
              setTutorialOpen(true);
            }}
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

      {ota.updateReady && !activeSession && (
        <div
          role="status"
          className="fixed inset-x-3 bottom-20 md:bottom-4 z-40 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-sky-300 bg-white px-4 py-3 text-sm shadow-lg dark:border-sky-700 dark:bg-slate-800"
        >
          <span className="font-semibold text-slate-800 dark:text-slate-100">עדכון חדש מוכן</span>
          <span className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void ota.applyNow()}
              className="min-h-[40px] rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white cursor-pointer dark:bg-sky-500"
            >
              לחץ לרענון
            </button>
            <button
              type="button"
              onClick={ota.dismiss}
              className="min-h-[40px] rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 cursor-pointer dark:text-slate-400"
            >
              אחר כך
            </button>
          </span>
        </div>
      )}

      <WhatsNewModal isOpen={newsOpen} onClose={handleCloseNews} onOpenTutorial={handleOpenTutorialFromNews} />
      <CoachMarkTour isOpen={tutorialOpen && !activeSession} onClose={handleCloseTutorial} />
      <VersionModal
        isOpen={versionOpen}
        onClose={() => setVersionOpen(false)}
        isNative={Capacitor.isNativePlatform()}
        info={ota.info}
        state={ota.state}
        onCheck={() => void ota.checkNow()}
        onApply={() => void ota.applyNow()}
        betaOn={settings.betaChannel}
        onToggleBeta={(on) => handleUpdateSettings({ betaChannel: on })}
        runningBeta={import.meta.env.VITE_OTA_CHANNEL === 'beta'}
      />

      {!inExam && (
        <LessonsModal
          view={lessonView}
          onChangeView={setLessonView}
          onClose={() => setLessonView(null)}
          onPractice={handlePracticeTopic}
        />
      )}

      {!inExam && (
        <FormulaSheetModal
          open={formulaModalOpen}
          onClose={() => setFormulaModalOpen(false)}
          onOpenLessons={() => handleOpenLessons('list')}
        />
      )}
    </div>
  );
}
