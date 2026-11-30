import { ArrowRight, Check, ChevronLeft, GraduationCap, Lightbulb, Play, X } from 'lucide-react';
import React, { useState } from 'react';
import { LESSONS, Lesson, getLesson } from '../data/lessons';
import { TOPIC_META } from '../data/topicsAndFormulas';
import { MathTopic } from '../types/math';
import { MathText } from './MathText';

/** 'list' shows the topic menu; a topic shows that lesson. */
export type LessonView = 'list' | MathTopic;

interface LessonsModalProps {
  view: LessonView | null;
  onChangeView: (view: LessonView) => void;
  onClose: () => void;
  onPractice: (topic: MathTopic) => void;
}

const OPTION_LETTERS = ['א', 'ב', 'ג', 'ד'];

const LessonBody: React.FC<{ lesson: Lesson; onPractice: () => void; onBack: () => void }> = ({
  lesson,
  onPractice,
  onBack,
}) => {
  const [step, setStep] = useState<'learn' | 'try'>('learn');
  const [picked, setPicked] = useState<[number | null, number | null]>([null, null]);
  const allAnswered = picked[0] !== null && picked[1] !== null;
  const correctCount = lesson.tryIt.filter((q, i) => picked[i] === q.correctIndex).length;

  const scrollTop = () => document.getElementById('lesson-scroll')?.scrollTo({ top: 0 });

  if (step === 'learn') {
    return (
      <>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{lesson.intro}</p>
        {lesson.blocks.map((b) => (
          <section key={b.heading}>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2">{b.heading}</h3>
            <div className="space-y-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 text-sm leading-loose text-slate-800 dark:text-slate-200">
              {b.body.map((line, i) => (
                <p key={i}>
                  <MathText text={line} />
                </p>
              ))}
            </div>
          </section>
        ))}

        <section>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2">דוגמה פתורה</h3>
          <div className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/30 p-4 space-y-3">
            <p className="text-sm font-semibold leading-loose text-slate-900 dark:text-slate-100">
              <MathText text={lesson.example.problem} />
            </p>
            <ol className="space-y-2">
              {lesson.example.steps.map((s, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-loose text-slate-800 dark:text-slate-200">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[11px] font-bold text-white font-mono-num">
                    {i + 1}
                  </span>
                  <span>
                    <MathText text={s} />
                  </span>
                </li>
              ))}
            </ol>
            <div className="flex gap-2 rounded-lg bg-white/80 dark:bg-slate-900/70 p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <span>
                <MathText text={lesson.example.takeaway} />
              </span>
            </div>
          </div>
        </section>

        <button
          type="button"
          onClick={() => {
            setStep('try');
            scrollTop();
          }}
          className="min-h-[48px] w-full rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span>נסה בעצמך</span>
          <ChevronLeft className="h-4 w-4" />
        </button>
      </>
    );
  }

  return (
    <>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        שתי שאלות קצרות על מה שלמדת. אחרי כל תשובה רואים מיד אם צדקת.
      </p>
      {lesson.tryIt.map((q, qi) => {
        const choice = picked[qi];
        const revealed = choice !== null;
        return (
          <section key={qi} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-loose">
              {qi + 1}. <MathText text={q.prompt} />
            </h3>
            <div className="grid gap-2">
              {q.options.map((opt, oi) => {
                const isRight = oi === q.correctIndex;
                const isChosen = choice === oi;
                let cls =
                  'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-sky-400';
                if (revealed && isRight)
                  cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-500';
                else if (revealed && isChosen)
                  cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-500';
                else if (revealed) cls = 'border-slate-200 dark:border-slate-800 opacity-60';
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={revealed}
                    onClick={() =>
                      setPicked((prev) => (qi === 0 ? [oi, prev[1]] : [prev[0], oi]))
                    }
                    className={`min-h-[48px] w-full rounded-xl border px-3 py-2 text-right text-sm flex items-center gap-3 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300">
                      {revealed && isRight ? <Check className="h-4 w-4 text-emerald-600" /> : OPTION_LETTERS[oi]}
                    </span>
                    <span className="text-slate-900 dark:text-slate-100">
                      <MathText text={opt} />
                    </span>
                  </button>
                );
              })}
            </div>
            {revealed && (
              <div
                role="status"
                className={`rounded-lg p-3 text-sm leading-loose ${
                  choice === q.correctIndex
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                    : 'bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
                }`}
              >
                <div className="font-bold">{choice === q.correctIndex ? 'נכון!' : 'לא בדיוק.'}</div>
                <MathText text={q.explanation} />
              </div>
            )}
          </section>
        );
      })}

      {allAnswered && (
        <div className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/30 p-4 space-y-3 text-center">
          <div className="text-base font-bold text-slate-900 dark:text-slate-100">
            {correctCount === 2 ? 'מצוין, שתי תשובות נכונות.' : correctCount === 1 ? 'תשובה אחת נכונה מתוך שתיים.' : 'עוד לא תפסת את זה, וזה בסדר.'}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {correctCount === 2 ? 'הזמן לתרגל שאלות אמיתיות בנושא.' : 'אפשר לחזור על ההסבר, או לתרגל ולראות פתרונות צעד אחר צעד.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <button
              type="button"
              onClick={onPractice}
              className="min-h-[48px] px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>תרגול בנושא</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPicked([null, null]);
                setStep('learn');
                scrollTop();
              }}
              className="min-h-[48px] px-5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm cursor-pointer"
            >
              חזרה להסבר
            </button>
            <button
              type="button"
              onClick={onBack}
              className="min-h-[48px] px-5 rounded-xl text-sky-800 dark:text-sky-300 font-semibold text-sm cursor-pointer"
            >
              לכל השיעורים
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const LessonsModal: React.FC<LessonsModalProps> = ({ view, onChangeView, onClose, onPractice }) => {
  if (view === null) return null;
  const lesson = view === 'list' ? null : getLesson(view);

  return (
    <div
      className="fixed inset-0 z-[55] flex items-end md:items-center justify-center bg-slate-950/50 backdrop-blur-sm p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="שיעורי עזר"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-t-3xl md:rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="md:hidden w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-3" />
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 min-w-0">
            {lesson ? (
              <button
                type="button"
                onClick={() => onChangeView('list')}
                aria-label="חזרה לרשימת השיעורים"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <GraduationCap className="w-5 h-5 text-sky-600 dark:text-sky-400 mx-1.5" />
            )}
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
              {lesson ? lesson.title : 'שיעורי עזר'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגירת שיעורי העזר"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div id="lesson-scroll" className="p-5 overflow-y-auto space-y-5">
          {lesson ? (
            <LessonBody
              key={lesson.topic}
              lesson={lesson}
              onPractice={() => onPractice(lesson.topic)}
              onBack={() => onChangeView('list')}
            />
          ) : (
            <>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                שיעור קצר לכל נושא: הסבר, דוגמה פתורה צעד אחר צעד, ושתי שאלות לנסות בעצמך.
              </p>
              <div className="grid gap-3">
                {LESSONS.map((l) => (
                  <button
                    key={l.topic}
                    type="button"
                    onClick={() => onChangeView(l.topic)}
                    className="min-h-[64px] text-right rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/30 hover:border-sky-400 dark:hover:border-sky-600 p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="text-base font-bold text-slate-900 dark:text-slate-100">{l.title}</div>
                      <div className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {TOPIC_META[l.topic].description}
                      </div>
                    </div>
                    <ChevronLeft className="h-5 w-5 shrink-0 text-slate-400" />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
