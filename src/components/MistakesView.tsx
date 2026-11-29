import { CheckCircle2, Play, RotateCcw } from 'lucide-react';
import React from 'react';
import { QUESTION_BANK } from '../data/questions';
import { TIER_META, TOPIC_META } from '../data/topicsAndFormulas';
import { MASTERY_REQUIRED_CORRECT } from '../services/mathEngine';
import {
  ActiveSessionConfig,
  SessionMode,
  TimerMode,
  UserProgress,
} from '../types/math';
import { MathText } from './MathText';

interface MistakesViewProps {
  progress: UserProgress;
  onStartMistakeReview: (config: ActiveSessionConfig) => void;
  onGoToPractice: () => void;
}

export const MistakesView: React.FC<MistakesViewProps> = ({
  progress,
  onStartMistakeReview,
  onGoToPractice,
}) => {
  const mistakeEntries = Object.values(progress.mistakes)
    .map((entry) => {
      const question = QUESTION_BANK.find((q) => q.id === entry.questionId);
      return question ? { entry, question } : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => b.entry.wrongCount - a.entry.wrongCount);

  const handleStart = () => {
    if (mistakeEntries.length === 0) return;
    onStartMistakeReview({
      mode: SessionMode.MISTAKES,
      tier: 'mixed',
      topic: 'all',
      questionCount: mistakeEntries.length,
      timerMode: TimerMode.OFF,
      timerDurationSeconds: 0,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100 text-balance">
            חזרה על טעויות
          </h1>
          <p className="mt-1.5 text-sm md:text-base text-slate-600 dark:text-slate-400">
            כל שאלה שנענתה שגוי נשמרת כאן אוטומטית. מענה נכון {MASTERY_REQUIRED_CORRECT} פעמים ברצף מסמן שליטה ומסיר אותה מהרשימה.
          </p>
        </div>

        {mistakeEntries.length > 0 && (
          <button
            type="button"
            onClick={handleStart}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>תרגול כל הטעויות ({mistakeEntries.length})</span>
          </button>
        )}
      </div>

      {/* Mastery stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">ממתינות לחזרה</div>
          <div className="mt-1 text-2xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
            {mistakeEntries.length}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">שאלות שנשלטו</div>
          <div className="mt-1 text-2xl font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
            {progress.masteredMistakeIds.length}
          </div>
        </div>
        <div className="col-span-2 sm:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">סף שליטה</div>
          <div className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
            {MASTERY_REQUIRED_CORRECT} תשובות נכונות רצופות
          </div>
        </div>
      </div>

      {mistakeEntries.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
          <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-slate-100">
            אין טעויות פתוחות כרגע
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            תרגלו שאלות חדשות או בצעו סימולציית מבחן — כל טעות תתווסף אוטומטית לרשימה לחיזוק ממוקד.
          </p>
          <button
            type="button"
            onClick={onGoToPractice}
            className="mt-5 min-h-[44px] px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>חזרה למסך התרגול</span>
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-200 dark:divide-slate-800">
          {mistakeEntries.map(({ entry, question }) => (
            <div key={question.id} className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {TIER_META[question.tier].label} · {TOPIC_META[question.topic].shortLabel} · שגיאות: <span className="font-mono-num">{entry.wrongCount}</span>
                </div>
                <div className="text-sm md:text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                  <MathText text={question.prompt} />
                </div>
              </div>
              <div className="shrink-0 text-xs font-medium text-slate-600 dark:text-slate-300 font-mono-num">
                שליטה: {entry.consecutiveCorrect}/{MASTERY_REQUIRED_CORRECT}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
