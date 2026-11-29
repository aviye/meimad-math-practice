import {
  Award,
  Check,
  Copy,
  Download,
  Flame,
  Share2,
  Target,
  Trash2,
  VolumeX,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { TIER_META, TOPIC_META } from '../data/topicsAndFormulas';
import {
  getEffectiveStreak,
  getLast7DaysActivity,
  getTodayAnsweredCount,
} from '../services/mathEngine';
import {
  buildProgressSharePayload,
  buildShareTextSummary,
  renderShareCardBlob,
  shareCardImage,
} from '../services/shareCard';
import {
  DifficultyTier,
  MathTopic,
  TimerMode,
  UserProgress,
  UserSettings,
} from '../types/math';

interface ProgressSettingsViewProps {
  progress: UserProgress;
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onResetProgress: () => void;
  onOpenVersion: () => void;
  onOpenTutorial: () => void;
}

export const ProgressSettingsView: React.FC<ProgressSettingsViewProps> = ({
  progress,
  settings,
  onUpdateSettings,
  onResetProgress,
  onOpenVersion,
  onOpenTutorial,
}) => {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const streak = getEffectiveStreak(progress);
  const todayAnswered = getTodayAnsweredCount(progress);
  const overallAccuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;
  const last7Days = useMemo(() => getLast7DaysActivity(progress), [progress]);
  const maxDaily = Math.max(
    settings.dailyGoal,
    ...last7Days.map((d) => d.answered),
    1
  );

  const sharePayload = useMemo(
    () => buildProgressSharePayload(progress),
    [progress]
  );

  const handleShareCard = async () => {
    try {
      const blob = await renderShareCardBlob(sharePayload, settings.darkMode);
      if (!blob) return;
      await shareCardImage(blob, 'meimad-math-progress.png', sharePayload.title, buildShareTextSummary(sharePayload));
    } catch {
      // Ignore canceled share
    }
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildShareTextSummary(sharePayload));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const tiers: DifficultyTier[] = [
    DifficultyTier.VERY_EASY,
    DifficultyTier.EASY,
    DifficultyTier.MEIMAD,
  ];
  const topics: MathTopic[] = [
    MathTopic.ARITHMETIC,
    MathTopic.ALGEBRA,
    MathTopic.WORD_PROBLEMS,
    MathTopic.GEOMETRY,
    MathTopic.DATA_SEQUENCES,
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100">
            התקדמות והגדרות
          </h1>
          <p className="mt-1.5 text-sm md:text-base text-slate-600 dark:text-slate-400">
            כל הנתונים נשמרים מקומית במכשיר ללא צורך בהרשמה או התחברות.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleShareCard}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
          >
            {typeof navigator.share === 'function' ? (
              <Share2 className="w-4 h-4" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>שיתוף כרטיס הישגים</span>
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-sm font-medium inline-flex items-center gap-1.5"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'הועתק' : 'טקסט'}</span>
          </button>
        </div>
      </div>

      {/* 4-column KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>דיוק כולל</span>
            <Target className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
            {overallAccuracy}%
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono-num">
            {progress.totalCorrect} / {progress.totalAnswered} שאלות
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>רצף ימי תרגול</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
            {streak}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono-num">
            שיא רצף: {progress.longestStreak} ימים
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>שיא אישי (כללי)</span>
            <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
            {progress.personalBestAccuracy}%
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono-num">
            שיא מבחן: {progress.personalBestExamScore}%
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">הספק היום</div>
          <div className="mt-2 text-2xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
            {todayAnswered} / {settings.dailyGoal}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            יעד יומי מוגדר
          </div>
        </div>
      </div>

      {/* Charts + Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Progress Analytics */}
        <div className="lg:col-span-7 space-y-6">
          {/* 7-day activity */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                פעילות ב־7 הימים האחרונים
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                יעד: {settings.dailyGoal} ביום
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4 border-b border-slate-200 dark:border-slate-800 pb-2">
              {last7Days.map((day) => {
                const barH =
                  day.answered > 0
                    ? Math.max(10, Math.round((day.answered / maxDaily) * 96))
                    : 4;
                const hitGoal = day.answered >= settings.dailyGoal;
                return (
                  <div key={day.dateKey} className="flex flex-col items-center justify-end h-full">
                    <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 mb-1">
                      {day.answered > 0 ? day.answered : ''}
                    </span>
                    <div
                      className={`w-full max-w-[28px] rounded-t-md transition-all ${
                        hitGoal
                          ? 'bg-emerald-600 dark:bg-emerald-500'
                          : day.answered > 0
                          ? 'bg-sky-600 dark:bg-sky-500'
                          : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                      style={{ height: `${barH}px` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-7 gap-2 pt-2 text-center text-xs font-medium text-slate-600 dark:text-slate-400">
              {last7Days.map((day) => (
                <span key={day.dateKey}>{day.label}</span>
              ))}
            </div>
          </div>

          {/* Tier & Topic Accuracy */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
                דיוק לפי רמת קושי
              </h2>
              <div className="space-y-3">
                {tiers.map((tierId) => {
                  const stat = progress.tierStats[tierId];
                  const acc =
                    stat.answered > 0
                      ? Math.round((stat.correct / stat.answered) * 100)
                      : 0;
                  return (
                    <div key={tierId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {TIER_META[tierId].label}
                        </span>
                        <span className="font-mono-num text-slate-600 dark:text-slate-400">
                          {stat.answered > 0 ? `${acc}% (${stat.correct}/${stat.answered})` : 'טרם תורגל'}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-sky-600 dark:bg-sky-500 transition-all"
                          style={{ width: `${acc}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
                דיוק לפי נושא
              </h2>
              <div className="space-y-3">
                {topics.map((topicId) => {
                  const stat = progress.topicStats[topicId];
                  const acc =
                    stat.answered > 0
                      ? Math.round((stat.correct / stat.answered) * 100)
                      : 0;
                  return (
                    <div key={topicId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {TOPIC_META[topicId].shortLabel}
                        </span>
                        <span className="font-mono-num text-slate-600 dark:text-slate-400">
                          {stat.answered > 0 ? `${acc}% (${stat.correct}/${stat.answered})` : 'טרם תורגל'}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 dark:bg-emerald-500 transition-all"
                          style={{ width: `${acc}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Settings Panel */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              העדפות ותצורה
            </h2>

            {/* Daily Goal */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="daily-goal-range"
                  className="text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  יעד שאלות יומי
                </label>
                <span className="text-sm font-mono-num font-bold text-sky-600 dark:text-sky-400">
                  {settings.dailyGoal} שאלות
                </span>
              </div>
              <input
                id="daily-goal-range"
                type="range"
                min={5}
                max={50}
                step={5}
                value={settings.dailyGoal}
                onChange={(e) => onUpdateSettings({ dailyGoal: Number(e.target.value) })}
                className="w-full accent-sky-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono-num text-slate-400 mt-1">
                <span>5</span>
                <span>25</span>
                <span>50</span>
              </div>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* Default Timer Mode */}
            <div>
              <div className="text-sm font-medium text-slate-800 dark:text-slate-200 mb-2">
                ברירת מחדל לטיימר בתרגול
              </div>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950">
                {(
                  [
                    { id: TimerMode.OFF, label: 'כבוי' },
                    { id: TimerMode.PER_QUESTION, label: 'לשאלה' },
                    { id: TimerMode.SESSION, label: 'לסבב' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onUpdateSettings({ defaultTimerMode: mode.id })}
                    className={`min-h-[40px] rounded-lg text-xs font-medium transition-colors ${
                      settings.defaultTimerMode === mode.id
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm font-semibold'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* Dark Mode */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  מצב תצוגה כהה
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  ניגודיות מותאמת לקריאת נוסחאות בחושך
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.darkMode}
                onClick={() => onUpdateSettings({ darkMode: !settings.darkMode })}
                className={`min-h-[44px] px-4 rounded-xl border text-xs font-semibold transition-colors ${
                  settings.darkMode
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                {settings.darkMode ? 'פעיל' : 'כבוי'}
              </button>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* TTS Setting - Disabled by default */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <VolumeX className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>הקראה קולית (TTS)</span>
                </div>
                <div className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  מושבתת כברירת מחדל כדי למנוע שיבוש בקריאת שברים, חזקות ומספרים בעברית.
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.ttsEnabled}
                onClick={() => onUpdateSettings({ ttsEnabled: !settings.ttsEnabled })}
                className={`min-h-[44px] px-4 rounded-xl border text-xs font-semibold shrink-0 transition-colors ${
                  settings.ttsEnabled
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                {settings.ttsEnabled ? 'פעיל' : 'כבוי'}
              </button>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* Tutorial + version */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onOpenTutorial}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                הצגת ההדרכה מחדש
              </button>
              <button
                type="button"
                onClick={onOpenVersion}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                גרסה ועדכונים
              </button>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* Reset Data */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="w-full min-h-[44px] px-4 rounded-xl border border-red-200 dark:border-red-900/70 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>איפוס כל נתוני ההתקדמות</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              לאפס את ההתקדמות?
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              פעולה זו תמחק לצמיתות את הסטטיסטיקות, הרצף היומי ורשימת הטעויות השמורה במכשיר.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                ביטול
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmResetOpen(false);
                }}
                className="min-h-[44px] px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold"
              >
                אישור איפוס
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
