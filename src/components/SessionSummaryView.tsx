import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  Download,
  RotateCcw,
  Share2,
  XCircle,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { TIER_META, TOPIC_META } from '../data/topicsAndFormulas';
import { formatDuration } from '../services/mathEngine';
import {
  buildProgressSharePayload,
  buildShareTextSummary,
  renderShareCardBlob,
} from '../services/shareCard';
import {
  MathTopic,
  SessionMode,
  SessionSummary,
  UserProgress,
} from '../types/math';
import { MathText } from './MathText';

interface SessionSummaryViewProps {
  summary: SessionSummary;
  progress: UserProgress;
  darkMode: boolean;
  onBackToHome: () => void;
  onRetrySame: () => void;
}

const HEBREW_LETTERS = ['א', 'ב', 'ג', 'ד'] as const;

export const SessionSummaryView: React.FC<SessionSummaryViewProps> = ({
  summary,
  progress,
  darkMode,
  onBackToHome,
  onRetrySame,
}) => {
  const [filter, setFilter] = useState<'all' | 'wrong'>('all');
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);

  const topicBreakdown = useMemo(() => {
    const map = new Map<MathTopic, { total: number; correct: number }>();
    summary.questions.forEach((q, idx) => {
      const ans = summary.answers[idx];
      const cur = map.get(q.topic) ?? { total: 0, correct: 0 };
      cur.total += 1;
      if (ans?.isCorrect) cur.correct += 1;
      map.set(q.topic, cur);
    });
    return Array.from(map.entries());
  }, [summary]);

  const displayedItems = useMemo(() => {
    return summary.questions
      .map((q, idx) => ({ question: q, answer: summary.answers[idx], index: idx }))
      .filter((item) => (filter === 'wrong' ? !item.answer?.isCorrect : true));
  }, [filter, summary]);

  const sharePayload = useMemo(() => {
    const modeLabel =
      summary.config.mode === SessionMode.EXAM
        ? 'סימולציית מבחן מימ״ד'
        : summary.config.mode === SessionMode.MISTAKES
        ? 'תרגול טעויות'
        : 'תרגול מתמטיקה';
    return buildProgressSharePayload(progress, {
      title: `מימ״ד מתמטיקה — ${modeLabel}`,
      subtitle: `${summary.correctCount} מתוך ${summary.questions.length} תשובות נכונות (${formatDuration(
        summary.totalElapsedSeconds
      )})`,
      accuracy: summary.accuracy,
    });
  }, [progress, summary]);

  const handleDownloadCard = async () => {
    setSharing(true);
    try {
      const blob = await renderShareCardBlob(sharePayload, darkMode);
      if (!blob) return;

      const file = new File([blob], 'meimad-math-summary.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: sharePayload.title,
          text: buildShareTextSummary(sharePayload),
        });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'meimad-math-summary.png';
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch {
      // User canceled share dialog cleanly
    } finally {
      setSharing(false);
    }
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(buildShareTextSummary(sharePayload));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Result Hero Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {summary.config.mode === SessionMode.EXAM
                ? 'סיכום מבחן מימ״ד'
                : summary.config.mode === SessionMode.MISTAKES
                ? 'סיכום חזרה על טעויות'
                : 'סיכום תרגול'}
            </div>
            <h1 className="mt-1 text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100">
              ציון: <span className="font-mono-num text-sky-600 dark:text-sky-400">{summary.accuracy}%</span>
            </h1>
            {summary.isNewPersonalBest && (
              <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                <Award className="w-4 h-4" />
                <span>שיא אישי חדש!</span>
              </div>
            )}
            {summary.newlyMasteredIds.length > 0 && (
              <div className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {summary.newlyMasteredIds.length} שאלות הוסרו מרשימת הטעויות לאחר שליטה מלאה!
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={sharing}
              onClick={handleDownloadCard}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              {typeof navigator.share === 'function' ? (
                <Share2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              ) : (
                <Download className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              )}
              <span>שיתוף / הורדת כרטיס</span>
            </button>

            <button
              type="button"
              onClick={handleCopyText}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'הועתק' : 'העתקת סיכום'}</span>
            </button>
          </div>
        </div>

        {/* KPI strip */}
        <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">תשובות נכונות</div>
            <div className="mt-0.5 text-xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
              {summary.correctCount}/{summary.questions.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">זמן כולל</div>
            <div dir="ltr" className="mt-0.5 text-xl font-bold font-mono-num text-right text-slate-900 dark:text-slate-100">
              {formatDuration(summary.totalElapsedSeconds)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">ממוצע לשאלה</div>
            <div className="mt-0.5 text-xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
              {summary.questions.length > 0
                ? `${Math.round(summary.totalElapsedSeconds / summary.questions.length)} שנ׳`
                : '0 שנ׳'}
            </div>
          </div>
        </div>

        {/* Topic Breakdown */}
        {topicBreakdown.length > 0 && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
              ביצועים לפי נושא
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {topicBreakdown.map(([topicId, stat]) => {
                const pct = Math.round((stat.correct / stat.total) * 100);
                return (
                  <div
                    key={topicId}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 text-sm"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {TOPIC_META[topicId].shortLabel}
                    </span>
                    <span className="font-mono-num font-semibold text-slate-700 dark:text-slate-300">
                      {stat.correct}/{stat.total} ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Navigation actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={onRetrySame}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>סבב נוסף באותה מתכונת</span>
          </button>
          <button
            type="button"
            onClick={onBackToHome}
            className="min-h-[48px] px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium text-sm"
          >
            חזרה למסך הראשי
          </button>
        </div>
      </div>

      {/* Detailed Per-Question Review */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            תחקור מלא של השאלות והפתרונות
          </h2>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 self-start">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              כל השאלות ({summary.questions.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('wrong')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition-colors ${
                filter === 'wrong'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              טעויות ({summary.questions.length - summary.correctCount})
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {displayedItems.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              אין שגיאות בסבב זה — כל התשובות נכונות!
            </div>
          ) : (
            displayedItems.map(({ question, answer, index }) => {
              const correct = answer?.isCorrect;
              const chosen = answer?.selectedIndex;
              return (
                <div key={question.id} className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      שאלה {index + 1} · {TIER_META[question.tier].label} ·{' '}
                      {TOPIC_META[question.topic].shortLabel}
                    </div>
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-bold shrink-0 ${
                        correct
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {correct ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>נכון</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />
                          <span>שגיאה</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                    <MathText text={question.prompt} />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5 text-sm">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 ml-1">תשובתך:</span>
                      <span
                        className={`font-semibold ${
                          correct
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-red-700 dark:text-red-400'
                        }`}
                      >
                        {chosen !== null && chosen !== undefined ? (
                          <>
                            {HEBREW_LETTERS[chosen]} — <MathText text={question.options[chosen]} />
                          </>
                        ) : (
                          'לא סומנה תשובה'
                        )}
                      </span>
                    </div>

                    {!correct && (
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 ml-1">
                          תשובה נכונה:
                        </span>
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {HEBREW_LETTERS[question.correctIndex]} —{' '}
                          <MathText text={question.options[question.correctIndex]} />
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 p-3.5 space-y-1.5">
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      הסבר הפתרון:
                    </div>
                    {question.explanationSteps.map((step, sIdx) => (
                      <div
                        key={sIdx}
                        className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2"
                      >
                        <span className="font-mono-num text-slate-400 mt-0.5">{sIdx + 1}.</span>
                        <MathText text={step} />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
