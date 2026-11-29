import { AlertCircle, Clock, Play } from 'lucide-react';
import React, { useState } from 'react';
import { TIER_META } from '../data/topicsAndFormulas';
import {
  ActiveSessionConfig,
  DifficultyTier,
  SessionMode,
  TimerMode,
  UserProgress,
} from '../types/math';

interface ExamSetupViewProps {
  progress: UserProgress;
  onStartExam: (config: ActiveSessionConfig) => void;
}

export const ExamSetupView: React.FC<ExamSetupViewProps> = ({
  progress,
  onStartExam,
}) => {
  const [tier, setTier] = useState<DifficultyTier | 'mixed'>('mixed');
  const [questionCount, setQuestionCount] = useState<number>(15);
  const [durationMinutes, setDurationMinutes] = useState<number>(20);

  const startPreset = (presetTier: DifficultyTier | 'mixed', count: number, mins: number) => {
    onStartExam({
      mode: SessionMode.EXAM,
      tier: presetTier,
      topic: 'all',
      questionCount: count,
      timerMode: TimerMode.SESSION,
      timerDurationSeconds: mins * 60,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100 text-balance">
          סימולציית מבחן מימ״ד
        </h1>
        <p className="mt-1.5 text-sm md:text-base text-slate-600 dark:text-slate-400">
          תנאי בחינה אמיתיים עם שעון עצר פעיל, מעבר חופשי בין שאלות וללא רמזים או פתרונות עד להגשה.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6">
          {/* Quick Presets */}
          <section>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
              סימולציות מהירות
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => startPreset('mixed', 20, 25)}
                className="min-h-[48px] text-right p-4 rounded-xl border border-sky-600/40 bg-sky-50/60 dark:border-sky-500/40 dark:bg-sky-950/30 hover:bg-sky-100/70 dark:hover:bg-sky-950/50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-slate-900 dark:text-slate-100">
                    סימולציית מימ״ד מלאה
                  </span>
                  <Clock className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  20 שאלות מדורגות מקושי קל לרמת מימ״ד · 25 דקות
                </p>
              </button>

              <button
                type="button"
                onClick={() => startPreset(DifficultyTier.MEIMAD, 12, 15)}
                className="min-h-[48px] text-right p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-slate-900 dark:text-slate-100">
                    מבחן ממוקד — רמת מימ״ד
                  </span>
                  <Clock className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  12 שאלות ברמת הבחינה הגבוהה · 15 דקות
                </p>
              </button>
            </div>
          </section>

          <hr className="border-slate-200 dark:border-slate-800" />

          {/* Custom Exam Builder */}
          <section className="space-y-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              התאמת בחינה אישית
            </h2>

            <div>
              <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                רמת שאלות
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: 'mixed', label: 'משולב (מדורג)' },
                    { id: DifficultyTier.VERY_EASY, label: TIER_META[DifficultyTier.VERY_EASY].label },
                    { id: DifficultyTier.EASY, label: TIER_META[DifficultyTier.EASY].label },
                    { id: DifficultyTier.MEIMAD, label: TIER_META[DifficultyTier.MEIMAD].label },
                  ] as const
                ).map((item) => {
                  const active = tier === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTier(item.id)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                        active
                          ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-500'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                  מספר שאלות בבחינה
                </div>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950">
                  {[10, 15, 20].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setQuestionCount(cnt)}
                      className={`min-h-[44px] rounded-lg text-sm font-mono-num font-semibold transition-colors ${
                        questionCount === cnt
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {cnt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                  זמן מוקצב (דקות)
                </div>
                <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950">
                  {[10, 15, 20, 30].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setDurationMinutes(mins)}
                      className={`min-h-[44px] rounded-lg text-sm font-mono-num font-semibold transition-colors ${
                        durationMinutes === mins
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {mins}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => startPreset(tier, questionCount, durationMinutes)}
              className="w-full min-h-[52px] px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 active:scale-[0.99] text-white font-semibold text-base flex items-center justify-center gap-2.5 transition-all"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>
                התחלת מבחן ({questionCount} שאלות · {durationMinutes} דקות)
              </span>
            </button>
          </section>
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-bold text-sm">
              <AlertCircle className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>כללי הסימולציה</span>
            </div>
            <ul className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              <li>• במהלך הבחינה לא יוצגו רמזים, דף נוסחאות או משוב מיידי.</li>
              <li>• ניתן לסמן שאלות לבדיקה ולנווט בחופשיות בין כל השאלות.</li>
              <li>• בסיום הזמן או בלחיצה על הגשה יוצג דוח תוצאות מפורט עם פתרון מלא לכל שאלה.</li>
              <li>• שיא מבחן אישי עדכני: <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">{progress.personalBestExamScore}%</span></li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};
