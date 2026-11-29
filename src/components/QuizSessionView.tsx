import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Flag,
  Lightbulb,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TIER_META, TOPIC_META } from '../data/topicsAndFormulas';
import { formatDuration } from '../services/mathEngine';
import { speakMathText, stopSpeaking } from '../services/tts';
import {
  ActiveSessionConfig,
  AnswerRecord,
  Question,
  SessionMode,
  TimerMode,
  UserSettings,
} from '../types/math';
import { MathText } from './MathText';
import { QuestionDiagram } from './QuestionDiagram';

interface QuizSessionViewProps {
  config: ActiveSessionConfig;
  questions: Question[];
  settings: UserSettings;
  onComplete: (answers: AnswerRecord[], totalElapsedSeconds: number) => void;
  onCancel: () => void;
  onOpenFormulas: () => void;
}

const HEBREW_LETTERS = ['א', 'ב', 'ג', 'ד'] as const;

export const QuizSessionView: React.FC<QuizSessionViewProps> = ({
  config,
  questions,
  settings,
  onComplete,
  onCancel,
  onOpenFormulas,
}) => {
  const isExam = config.mode === SessionMode.EXAM;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number | null>>({});
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [showHintForId, setShowHintForId] = useState<Record<string, boolean>>({});
  const [questionElapsedMap, setQuestionElapsedMap] = useState<Record<string, number>>({});

  const [totalElapsed, setTotalElapsed] = useState(0);
  const [questionRemaining, setQuestionRemaining] = useState(
    config.timerMode === TimerMode.PER_QUESTION ? config.timerDurationSeconds : 0
  );
  const [sessionRemaining, setSessionRemaining] = useState(
    config.timerMode === TimerMode.SESSION ? config.timerDurationSeconds : 0
  );

  const [confirmExitOpen, setConfirmExitOpen] = useState(false);
  const [confirmSubmitExamOpen, setConfirmSubmitExamOpen] = useState(false);

  const completedRef = useRef(false);
  const currentQuestion = questions[currentIndex];

  const finishSession = useCallback(
    (finalElapsed: number) => {
      if (completedRef.current) return;
      completedRef.current = true;
      stopSpeaking();

      const records: AnswerRecord[] = questions.map((q) => {
        const chosen = selectedOptions[q.id] ?? null;
        return {
          questionId: q.id,
          selectedIndex: chosen,
          isCorrect: chosen !== null && chosen === q.correctIndex,
          timeSpentSeconds: questionElapsedMap[q.id] ?? 0,
          flagged: Boolean(flaggedIds[q.id]),
        };
      });

      onComplete(records, finalElapsed);
    },
    [flaggedIds, onComplete, questionElapsedMap, questions, selectedOptions]
  );

  // Stop TTS when changing question or unmounting
  useEffect(() => {
    return () => stopSpeaking();
  }, [currentIndex]);

  // Android back button: toggle the exit confirmation (exams use the submit dialog instead)
  useEffect(() => {
    const onBack = () => {
      if (confirmSubmitExamOpen) setConfirmSubmitExamOpen(false);
      else setConfirmExitOpen((open) => !open);
    };
    window.addEventListener('meimad:back', onBack);
    return () => window.removeEventListener('meimad:back', onBack);
  }, [confirmSubmitExamOpen]);

  // Reset per-question timer when moving to an unrevealed question
  useEffect(() => {
    if (config.timerMode === TimerMode.PER_QUESTION && currentQuestion) {
      if (!revealedIds[currentQuestion.id]) {
        setQuestionRemaining(config.timerDurationSeconds);
      }
    }
  }, [config.timerDurationSeconds, config.timerMode, currentQuestion, revealedIds]);

  // Master 1-second tick
  useEffect(() => {
    const interval = window.setInterval(() => {
      setTotalElapsed((prev) => prev + 1);

      if (currentQuestion && (isExam || !revealedIds[currentQuestion.id])) {
        setQuestionElapsedMap((prev) => ({
          ...prev,
          [currentQuestion.id]: (prev[currentQuestion.id] ?? 0) + 1,
        }));
      }

      if (config.timerMode === TimerMode.SESSION) {
        setSessionRemaining((prev) => {
          if (prev <= 1) {
            return 0;
          }
          return prev - 1;
        });
      } else if (
        config.timerMode === TimerMode.PER_QUESTION &&
        currentQuestion &&
        !revealedIds[currentQuestion.id]
      ) {
        setQuestionRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [config.timerMode, currentQuestion, isExam, revealedIds]);

  // Handle session timer reaching 0
  useEffect(() => {
    if (config.timerMode === TimerMode.SESSION && sessionRemaining === 0 && totalElapsed > 0) {
      finishSession(totalElapsed);
    }
  }, [config.timerMode, finishSession, sessionRemaining, totalElapsed]);

  // Handle per-question timer reaching 0
  useEffect(() => {
    if (
      config.timerMode === TimerMode.PER_QUESTION &&
      questionRemaining === 0 &&
      currentQuestion &&
      !revealedIds[currentQuestion.id]
    ) {
      if (isExam) {
        if (currentIndex < questions.length - 1) {
          setCurrentIndex((i) => i + 1);
        } else {
          finishSession(totalElapsed);
        }
      } else {
        setRevealedIds((prev) => ({ ...prev, [currentQuestion.id]: true }));
      }
    }
  }, [
    config.timerMode,
    currentIndex,
    currentQuestion,
    finishSession,
    isExam,
    questionRemaining,
    questions.length,
    revealedIds,
    totalElapsed,
  ]);

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion) return;

    if (isExam) {
      setSelectedOptions((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
      return;
    }

    if (revealedIds[currentQuestion.id]) return;

    setSelectedOptions((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
    setRevealedIds((prev) => ({ ...prev, [currentQuestion.id]: true }));
  };

  const toggleFlag = () => {
    if (!currentQuestion) return;
    setFlaggedIds((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
  };

  const unansweredCount = useMemo(() => {
    return questions.filter((q) => selectedOptions[q.id] === undefined || selectedOptions[q.id] === null).length;
  }, [questions, selectedOptions]);

  if (!currentQuestion) return null;

  const selected = selectedOptions[currentQuestion.id] ?? null;
  const isRevealed = !isExam && Boolean(revealedIds[currentQuestion.id]);
  const isCorrect = selected !== null && selected === currentQuestion.correctIndex;
  const isLast = currentIndex === questions.length - 1;
  const hintVisible = !isExam && Boolean(showHintForId[currentQuestion.id]);
  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);

  const timerDisplay =
    config.timerMode === TimerMode.SESSION
      ? formatDuration(sessionRemaining)
      : config.timerMode === TimerMode.PER_QUESTION
      ? formatDuration(questionRemaining)
      : formatDuration(totalElapsed);

  const timerLow =
    (config.timerMode === TimerMode.SESSION && sessionRemaining <= 60) ||
    (config.timerMode === TimerMode.PER_QUESTION && questionRemaining <= 15 && !isRevealed);

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-24 md:pb-8">
      {/* Session Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setConfirmExitOpen(true)}
              aria-label="יציאה מהסבב"
              className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {isExam
                  ? 'סימולציית מבחן מימ״ד · ללא רמזים'
                  : config.mode === SessionMode.MISTAKES
                  ? 'חזרה על טעויות'
                  : `${TIER_META[currentQuestion.tier].label} · ${TOPIC_META[currentQuestion.topic].shortLabel}`}
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                שאלה {currentIndex + 1} מתוך {questions.length}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isExam && (
              <button
                type="button"
                onClick={onOpenFormulas}
                aria-label="פתיחת דף נוסחאות"
                className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span className="hidden sm:inline">נוסחאות</span>
              </button>
            )}

            <div
              dir="ltr"
              className={`min-h-[44px] px-3 rounded-xl border font-mono-num text-sm font-semibold flex items-center gap-2 ${
                timerLow
                  ? 'border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>{timerDisplay}</span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-sky-600 dark:bg-sky-500 transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Exam question navigator */}
        {isExam && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {questions.map((q, idx) => {
              const answered = selectedOptions[q.id] !== undefined && selectedOptions[q.id] !== null;
              const flagged = Boolean(flaggedIds[q.id]);
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`min-w-[36px] h-9 px-2 rounded-lg text-xs font-mono-num font-semibold border transition-colors ${
                    isCurrent
                      ? 'border-sky-600 bg-sky-600 text-white'
                      : flagged
                      ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                      : answered
                      ? 'border-slate-300 bg-slate-200/80 text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100'
                      : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Question Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-7 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {TIER_META[currentQuestion.tier].label} · {TOPIC_META[currentQuestion.topic].label}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isExam && (
              <button
                type="button"
                onClick={toggleFlag}
                className={`min-h-[40px] px-3 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  flaggedIds[currentQuestion.id]
                    ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{flaggedIds[currentQuestion.id] ? 'מסומן' : 'סימון'}</span>
              </button>
            )}

            {!isExam && settings.ttsEnabled && (
              <button
                type="button"
                onClick={() => speakMathText(currentQuestion.prompt, settings.ttsEnabled)}
                aria-label="הקראת שאלה"
                className="min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium flex items-center gap-1.5"
              >
                <Volume2 className="w-4 h-4" />
                <span>הקראה</span>
              </button>
            )}
          </div>
        </div>

        {/* Question Prompt */}
        <div className="text-lg md:text-xl font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
          <MathText text={currentQuestion.prompt} />
        </div>

        {/* Optional Diagram */}
        {currentQuestion.diagram && <QuestionDiagram diagram={currentQuestion.diagram} />}

        {/* Optional Formula Hint in Practice / Mistakes mode ONLY */}
        {!isExam && currentQuestion.formulaHint && !isRevealed && (
          <div>
            {!hintVisible ? (
              <button
                type="button"
                onClick={() =>
                  setShowHintForId((prev) => ({ ...prev, [currentQuestion.id]: true }))
                }
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-medium inline-flex items-center gap-2 transition-colors"
              >
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>הצגת רמז לפתרון</span>
              </button>
            ) : (
              <div className="p-3.5 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 text-sm text-amber-950 dark:text-amber-200">
                <span className="font-bold ml-1.5">רמז:</span>
                <MathText text={currentQuestion.formulaHint} />
              </div>
            )}
          </div>
        )}

        {/* 4 Thumb-Friendly Answer Options */}
        <div className="grid grid-cols-1 gap-3 pt-1">
          {currentQuestion.options.map((opt, idx) => {
            const isSelected = selected === idx;
            const isCorrectOption = idx === currentQuestion.correctIndex;

            let optionClasses =
              'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 text-slate-900 dark:text-slate-100 hover:border-sky-400 dark:hover:border-sky-600 hover:bg-slate-50 dark:hover:bg-slate-800/70';

            if (isExam) {
              if (isSelected) {
                optionClasses =
                  'border-sky-600 bg-sky-50 dark:border-sky-500 dark:bg-sky-950/50 text-slate-900 dark:text-white';
              }
            } else if (isRevealed) {
              if (isCorrectOption) {
                optionClasses =
                  'border-emerald-600 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100';
              } else if (isSelected && !isCorrectOption) {
                optionClasses =
                  'border-red-600 bg-red-50 dark:border-red-500 dark:bg-red-950/40 text-red-950 dark:text-red-100';
              } else {
                optionClasses =
                  'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/20 text-slate-500 dark:text-slate-400 opacity-75';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isRevealed}
                onClick={() => handleSelectOption(idx)}
                className={`min-h-[56px] w-full px-4 py-3.5 rounded-xl border text-right flex items-center justify-between gap-3 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${optionClasses}`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 border ${
                      isExam && isSelected
                        ? 'bg-sky-600 border-sky-600 text-white'
                        : isRevealed && isCorrectOption
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : isRevealed && isSelected && !isCorrectOption
                        ? 'bg-red-600 border-red-600 text-white'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900'
                    }`}
                  >
                    {HEBREW_LETTERS[idx]}
                  </span>
                  <span className="text-base md:text-lg font-medium leading-snug">
                    <MathText text={opt} />
                  </span>
                </div>

                {isRevealed && isCorrectOption && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                )}
                {isRevealed && isSelected && !isCorrectOption && (
                  <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Immediate Feedback + Step-by-Step Solution (Practice & Mistakes ONLY) */}
        {isRevealed && (
          <div className="pt-2 space-y-4">
            <div
              className={`p-4 rounded-xl border flex items-start gap-3 ${
                isCorrect
                  ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-100'
                  : 'border-red-300 bg-red-50/70 dark:border-red-800 dark:bg-red-950/30 text-red-950 dark:text-red-100'
              }`}
            >
              {isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="text-sm font-bold">
                  {isCorrect
                    ? 'תשובה נכונה!'
                    : selected === null
                    ? 'הזמן הסתיים — התשובה הנכונה היא ' +
                      HEBREW_LETTERS[currentQuestion.correctIndex]
                    : 'לא מדויק — התשובה הנכונה היא ' +
                      HEBREW_LETTERS[currentQuestion.correctIndex]}
                </div>
                {!isCorrect && (
                  <p className="mt-0.5 text-xs opacity-90">
                    השאלה נשמרה ברשימת הטעויות לתרגול חוזר עד לשליטה מלאה.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 p-4 space-y-2.5">
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                פתרון שלב אחר שלב
              </div>
              <ol className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {currentQuestion.explanationSteps.map((step, sIdx) => (
                  <li key={sIdx} className="flex items-start gap-2.5">
                    <span className="font-mono-num text-xs font-bold text-slate-500 dark:text-slate-400 mt-1 shrink-0">
                      {sIdx + 1}.
                    </span>
                    <div className="min-w-0">
                      <MathText text={step} />
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Bar (Thumb-Friendly Sticky on Mobile) */}
      <div className="fixed bottom-0 left-0 right-0 md:static z-30 p-3 md:p-0 bg-white/95 dark:bg-slate-950/95 md:bg-transparent border-t border-slate-200 dark:border-slate-800 md:border-t-0 backdrop-blur-md md:backdrop-blur-none pb-safe">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          {isExam ? (
            <>
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 disabled:opacity-40 text-sm font-medium inline-flex items-center gap-1.5"
              >
                <ArrowRight className="w-4 h-4" />
                <span>הקודמת</span>
              </button>

              {!isLast ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                  className="flex-1 md:flex-none min-h-[48px] px-6 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-1.5"
                >
                  <span>השאלה הבאה</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmSubmitExamOpen(true)}
                  className="flex-1 md:flex-none min-h-[48px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2"
                >
                  <span>הגשת מבחן</span>
                </button>
              )}

              {!isLast && (
                <button
                  type="button"
                  onClick={() => setConfirmSubmitExamOpen(true)}
                  className="min-h-[48px] px-4 rounded-xl border border-emerald-600 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-sm font-semibold whitespace-nowrap"
                >
                  הגשה
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              disabled={!isRevealed}
              onClick={() => {
                if (isLast) {
                  finishSession(totalElapsed);
                } else {
                  setCurrentIndex((i) => i + 1);
                }
              }}
              className="w-full min-h-[52px] px-6 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-500 text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors"
            >
              <span>
                {!isRevealed
                  ? 'בחרו תשובה להמשך'
                  : isLast
                  ? 'סיום והצגת סיכום'
                  : 'לשאלה הבאה'}
              </span>
              {isRevealed && <ArrowLeft className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Exit Confirmation Modal */}
      {confirmExitOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              לצאת מהסבב הנוכחי?
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              יציאה כעת תבטל את הסבב ולא תשמור את התשובות מהסבב הזה.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmExitOpen(false)}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                המשך בתרגול
              </button>
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  onCancel();
                }}
                className="min-h-[44px] px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold"
              >
                צא מהסבב
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exam Submit Confirmation Modal */}
      {confirmSubmitExamOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              להגיש את המבחן?
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {unansweredCount > 0
                ? `נותרו ${unansweredCount} שאלות ללא מענה. האם להגיש את המבחן בכל זאת?`
                : 'כל השאלות נענו. לאחר ההגשה יוצגו הציונים והפתרונות המלאים.'}
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmSubmitExamOpen(false)}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                חזרה לבחינה
              </button>
              <button
                type="button"
                onClick={() => finishSession(totalElapsed)}
                className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
              >
                הגשה וסיום
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
