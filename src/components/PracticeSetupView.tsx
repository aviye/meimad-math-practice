import { ArrowLeft, BookOpen, GraduationCap, Flame, Play, RotateCcw, Target } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { QUESTION_BANK } from '../data/questions';
import { TIER_META, TOPIC_META } from '../data/topicsAndFormulas';
import { countUnseen, getEffectiveStreak, getTodayAnsweredCount } from '../services/mathEngine';
import {
  ActiveSessionConfig,
  DifficultyTier,
  MathTopic,
  SessionMode,
  TimerMode,
  UserProgress,
  UserSettings,
} from '../types/math';

interface PracticeSetupViewProps {
  progress: UserProgress;
  settings: UserSettings;
  onStartSession: (config: ActiveSessionConfig) => void;
  onOpenFormulas: () => void;
  onOpenLessons: () => void;
  onGoToMistakes: () => void;
}

export const PracticeSetupView: React.FC<PracticeSetupViewProps> = ({
  progress,
  settings,
  onStartSession,
  onOpenFormulas,
  onOpenLessons,
  onGoToMistakes,
}) => {
  const [selectedTier, setSelectedTier] = useState<DifficultyTier>(DifficultyTier.VERY_EASY);
  const [selectedTopic, setSelectedTopic] = useState<MathTopic | 'all'>('all');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [timerChoice, setTimerChoice] = useState<'off' | '60s' | '90s' | '15m'>(() => {
    if (settings.defaultTimerMode === TimerMode.PER_QUESTION) {
      return settings.defaultPerQuestionSeconds <= 60 ? '60s' : '90s';
    }
    if (settings.defaultTimerMode === TimerMode.SESSION) return '15m';
    return 'off';
  });

  const availableCount = useMemo(() => {
    return QUESTION_BANK.filter(
      (q) =>
        q.tier === selectedTier &&
        (selectedTopic === 'all' || q.topic === selectedTopic)
    ).length;
  }, [selectedTier, selectedTopic]);

  const unseenCount = useMemo(
    () => countUnseen(progress, selectedTier, selectedTopic),
    [progress, selectedTier, selectedTopic]
  );
  const effectiveCount = Math.min(questionCount, availableCount);
  const todayAnswered = getTodayAnsweredCount(progress);
  const goalPct = Math.min(100, Math.round((todayAnswered / settings.dailyGoal) * 100));
  const streak = getEffectiveStreak(progress);
  const mistakeCount = Object.keys(progress.mistakes).length;
  const overallAccuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  const ringRadius = 34;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (goalPct / 100) * ringCircumference;

  const handleStart = () => {
    if (availableCount === 0) return;
    let timerMode = TimerMode.OFF;
    let timerDurationSeconds = 0;

    if (timerChoice === '60s') {
      timerMode = TimerMode.PER_QUESTION;
      timerDurationSeconds = 60;
    } else if (timerChoice === '90s') {
      timerMode = TimerMode.PER_QUESTION;
      timerDurationSeconds = 90;
    } else if (timerChoice === '15m') {
      timerMode = TimerMode.SESSION;
      timerDurationSeconds = 15 * 60;
    }

    onStartSession({
      mode: SessionMode.PRACTICE,
      tier: selectedTier,
      topic: selectedTopic,
      questionCount: effectiveCount,
      timerMode,
      timerDurationSeconds,
    });
  };

  const tiers: DifficultyTier[] = [
    DifficultyTier.VERY_EASY,
    DifficultyTier.EASY,
    DifficultyTier.MEIMAD,
  ];

  const topics: Array<MathTopic | 'all'> = [
    'all',
    MathTopic.ARITHMETIC,
    MathTopic.ALGEBRA,
    MathTopic.WORD_PROBLEMS,
    MathTopic.GEOMETRY,
    MathTopic.DATA_SEQUENCES,
  ];

  return (
    <div className="space-y-6">
      {/* Page Intro */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100 text-balance">
            תרגול מתמטיקה למבחן מימ״ד
          </h1>
          <p className="mt-1.5 text-sm md:text-base text-slate-600 dark:text-slate-400">
            בחרו רמת קושי ונושא לתרגול מודרך עם משוב מיידי והסבר פתרון שלב אחר שלב.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
          type="button"
          data-tour="formulas"
          onClick={onOpenFormulas}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
        >
          <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          <span>דף נוסחאות</span>
          </button>
          <button
            type="button"
            data-tour="lessons"
            onClick={onOpenLessons}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            <GraduationCap className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>שיעורי עזר</span>
          </button>
        </div>
      </div>

      {/* Main 2-column grid on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Setup Column */}
        <div className="lg:col-span-8 space-y-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6">
          {/* Step 1: Tier */}
          <section data-tour="tier">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
              01. בחירת רמת קושי
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {tiers.map((tierId) => {
                const meta = TIER_META[tierId];
                const stat = progress.tierStats[tierId];
                const tierAcc =
                  stat.answered > 0
                    ? Math.round((stat.correct / stat.answered) * 100)
                    : null;
                const active = selectedTier === tierId;
                return (
                  <button
                    key={tierId}
                    type="button"
                    onClick={() => setSelectedTier(tierId)}
                    className={`min-h-[44px] text-right p-4 rounded-xl border transition-all flex flex-col justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                      active
                        ? 'border-sky-600 bg-sky-50/70 dark:border-sky-500 dark:bg-sky-950/40'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="text-base font-bold text-slate-900 dark:text-slate-100">
                        {meta.label}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {meta.shortDesc}
                      </p>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                      {tierAcc !== null
                        ? `הצלחה: ${tierAcc}% · ${stat.answered} נענו`
                        : meta.examContext}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <hr className="border-slate-200 dark:border-slate-800" />

          {/* Step 2: Topic */}
          <section data-tour="topic">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
              02. בחירת נושא
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {topics.map((topicId) => {
                const active = selectedTopic === topicId;
                const count = QUESTION_BANK.filter(
                  (q) =>
                    q.tier === selectedTier &&
                    (topicId === 'all' || q.topic === topicId)
                ).length;
                const label =
                  topicId === 'all' ? 'כל הנושאים' : TOPIC_META[topicId].shortLabel;
                return (
                  <button
                    key={topicId}
                    type="button"
                    onClick={() => setSelectedTopic(topicId)}
                    className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-right transition-colors flex items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                      active
                        ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-500 dark:bg-sky-600'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-sm font-medium truncate">{label}</span>
                    <span
                      className={`text-xs font-mono-num shrink-0 ${
                        active ? 'text-sky-100' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <hr className="border-slate-200 dark:border-slate-800" />

          {/* Step 3: Count & Timer */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2.5">
                03. מספר שאלות
              </h2>
              <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950">
                {[5, 10, 15, 20].map((cnt) => {
                  const active = questionCount === cnt;
                  return (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setQuestionCount(cnt)}
                      className={`min-h-[44px] rounded-lg text-sm font-mono-num font-semibold transition-colors ${
                        active
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {cnt}
                    </button>
                  );
                })}
              </div>
              {availableCount > 0 && (
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {unseenCount > 0
                    ? `${unseenCount} מתוך ${availableCount} שאלות עוד לא תורגלו בסבב הנוכחי.`
                    : `תרגלת את כל ${availableCount} השאלות. הסבב הבא יתחיל מחדש.`}
                </p>
              )}
              {effectiveCount < questionCount && (
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  בנושא זה קיימות {availableCount} שאלות ברמה שנבחרה — יוצגו כולן.
                </p>
              )}
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2.5">
                04. טיימר תרגול
              </h2>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950">
                {(
                  [
                    { id: 'off', label: 'ללא טיימר' },
                    { id: '60s', label: '60 שנ׳ / שאלה' },
                    { id: '90s', label: '90 שנ׳ / שאלה' },
                    { id: '15m', label: '15 דק׳ לסבב' },
                  ] as const
                ).map((opt) => {
                  const active = timerChoice === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTimerChoice(opt.id)}
                      className={`min-h-[44px] px-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm font-semibold'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Primary CTA */}
          <div className="pt-2">
            <button
              type="button"
              data-tour="start"
              onClick={handleStart}
              className="w-full min-h-[52px] px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 active:scale-[0.99] text-white font-semibold text-base flex items-center justify-center gap-2.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>
                התחלת תרגול ({effectiveCount} שאלות · {TIER_META[selectedTier].label})
              </span>
            </button>
          </div>
        </div>

        {/* Right / Summary Column */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Daily Goal Card */}
          <div data-tour="goal" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  יעד יומי
                </div>
                <div className="mt-1 text-2xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
                  {todayAnswered} / {settings.dailyGoal}
                </div>
                <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {goalPct >= 100
                    ? 'כל הכבוד! הושלם היעד להיום'
                    : `עוד ${Math.max(0, settings.dailyGoal - todayAnswered)} שאלות ליעד`}
                </div>
              </div>

              <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                  <circle
                    cx="40"
                    cy="40"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    className="text-slate-200 dark:text-slate-800"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="text-sky-600 dark:text-sky-400 transition-all duration-300"
                  />
                </svg>
                <span className="absolute text-sm font-bold font-mono-num text-slate-900 dark:text-slate-100">
                  {goalPct}%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Flame className="w-5 h-5 text-amber-500 shrink-0" />
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">רצף ימים</div>
                  <div className="text-base font-bold font-mono-num text-slate-900 dark:text-slate-100">
                    {streak}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Target className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">דיוק כולל</div>
                  <div className="text-base font-bold font-mono-num text-slate-900 dark:text-slate-100">
                    {overallAccuracy}%
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mistake Review Prompt */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                חזרה על טעויות
              </h3>
              <span className="text-sm font-mono-num font-semibold text-slate-700 dark:text-slate-300">
                {mistakeCount} בתור
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {mistakeCount > 0
                ? 'שאלות שנענו לא נכון נשמרות אוטומטית לתרגול חוזר עד לשליטה מלאה.'
                : 'אין כרגע טעויות ממתינות לחזרה. טעויות שייצברו בתרגול או במבחן יופיעו כאן.'}
            </p>
            {mistakeCount > 0 && (
              <button
                type="button"
                onClick={onGoToMistakes}
                className="mt-4 w-full min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  מעבר לתרגול טעויות
                </span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
