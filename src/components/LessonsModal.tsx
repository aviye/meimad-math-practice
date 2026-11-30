import { ArrowRight, Check, ChevronLeft, GraduationCap, Lightbulb, Play, X, XCircle } from 'lucide-react';
import React, { useState } from 'react';
import { ExampleLevel, LESSONS, Lesson, WorkedExample, getLesson } from '../data/lessons';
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

const LEVEL_META: Record<ExampleLevel, { label: string; cls: string }> = {
  easy: { label: 'קל', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' },
  medium: { label: 'בינוני', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' },
  exam: { label: 'רמת מבחן', cls: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300' },
};

const ExampleCard: React.FC<{ ex: WorkedExample; index: number }> = ({ ex, index }) => (
  <div className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/30 p-4 space-y-3">
    <div className="flex items-center gap-2">
      <span className="text-xs font-bold text-slate-500 dark:text-slate-400">דוגמה {index + 1}</span>
      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${LEVEL_META[ex.level].cls}`}>
        {LEVEL_META[ex.level].label}
      </span>
    </div>
    <p className="text-sm font-semibold leading-loose text-slate-900 dark:text-slate-100">
      <MathText text={ex.problem} />
    </p>
    <ol className="space-y-2">
      {ex.steps.map((st, i) => (
        <li key={i} className="flex gap-2.5 text-sm leading-loose text-slate-800 dark:text-slate-200">
          <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[11px] font-bold text-white font-mono-num">
            {i + 1}
          </span>
          <span>
            <MathText text={st} />
          </span>
        </li>
      ))}
    </ol>
    {ex.takeaway && (
      <div className="flex gap-2 rounded-lg bg-white/80 dark:bg-slate-900/70 p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
        <span>
          <MathText text={ex.takeaway} />
        </span>
      </div>
    )}
  </div>
);

const LessonBody: React.FC<{ lesson: Lesson; onPractice: () => void; onBack: () => void }> = ({
  lesson,
  onPractice,
  onBack,
}) => {
  // Pages: one per sub-topic, then common mistakes, then "try it yourself".
  const mistakesPage = lesson.sections.length;
  const tryPage = lesson.sections.length + 1;
  const pageTitles = [...lesson.sections.map((x) => x.title), 'טעויות נפוצות', 'נסה בעצמך'];
  const lastPage = tryPage;

  const [page, setPage] = useState(0);
  const [picked, setPicked] = useState<Array<number | null>>(() => lesson.tryIt.map(() => null));
  const allAnswered = picked.every((x) => x !== null);
  const correctCount = lesson.tryIt.filter((q, i) => picked[i] === q.correctIndex).length;

  const goTo = (n: number) => {
    setPage(n);
    document.getElementById('lesson-scroll')?.scrollTo({ top: 0 });
  };

  const chips = (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="חלקי השיעור">
      {pageTitles.map((t, i) => (
        <button
          key={t}
          type="button"
          role="tab"
          aria-selected={i === page}
          onClick={() => goTo(i)}
          className={`shrink-0 min-h-[36px] rounded-full border px-3 text-xs font-semibold cursor-pointer transition-colors ${
            i === page
              ? 'border-sky-600 bg-sky-600 text-white'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  );

  const nav = page < lastPage && (
    <div className="flex gap-2 pt-1">
      {page > 0 && (
        <button
          type="button"
          onClick={() => goTo(page - 1)}
          className="min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm cursor-pointer"
        >
          הקודם
        </button>
      )}
      <button
        type="button"
        onClick={() => goTo(page + 1)}
        className="min-h-[48px] flex-1 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <span>{pageTitles[page + 1] === 'נסה בעצמך' ? 'נסה בעצמך' : `הבא: ${pageTitles[page + 1]}`}</span>
        <ChevronLeft className="h-4 w-4" />
      </button>
    </div>
  );

  if (page < lesson.sections.length) {
    const sec = lesson.sections[page];
    return (
      <>
        {chips}
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          חלק {page + 1} מתוך {lesson.sections.length}
        </div>
        {page === 0 && (
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{lesson.intro}</p>
        )}
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{sec.title}</h3>
        <div className="space-y-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 text-sm leading-loose text-slate-800 dark:text-slate-200">
          {sec.explain.map((line, i) => (
            <p key={i}>
              <MathText text={line} />
            </p>
          ))}
          {sec.table && (
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr>
                  {sec.table.headers.map((h) => (
                    <th key={h} className="border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-right font-bold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sec.table.rows.map((r, ri) => (
                  <tr key={ri}>
                    {r.map((c, ci) => (
                      <td key={ci} className="border border-slate-300 dark:border-slate-700 px-3 py-1.5 font-mono-num">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">דוגמאות פתורות, מהקל אל רמת המבחן</h4>
        {sec.examples.map((ex, i) => (
          <ExampleCard key={i} ex={ex} index={i} />
        ))}
        {nav}
      </>
    );
  }

  if (page === mistakesPage) {
    return (
      <>
        {chips}
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">טעויות נפוצות</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          אלה הטעויות שתלמידים עושים הכי הרבה בנושא הזה. כדאי לקרוא ולוודא שאתם לא עושים אותן.
        </p>
        {lesson.mistakes.map((m, i) => (
          <div key={i} className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex gap-2.5 bg-rose-50 dark:bg-rose-950/30 p-3 text-sm leading-loose text-rose-900 dark:text-rose-200">
              <XCircle className="mt-1 h-4 w-4 shrink-0" />
              <span>
                <span className="font-bold">טעות: </span>
                <MathText text={m.wrong} />
              </span>
            </div>
            <div className="flex gap-2.5 bg-emerald-50 dark:bg-emerald-950/30 p-3 text-sm leading-loose text-emerald-900 dark:text-emerald-200">
              <Check className="mt-1 h-4 w-4 shrink-0" />
              <span>
                <span className="font-bold">נכון: </span>
                <MathText text={m.right} />
              </span>
            </div>
          </div>
        ))}
        {nav}
      </>
    );
  }

  return (
    <>
      {chips}
      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">נסה בעצמך</h3>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {lesson.tryIt.length} שאלות על מה שלמדת. אחרי כל תשובה רואים מיד אם צדקת, ואיך פותרים.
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
                    onClick={() => setPicked((prev) => prev.map((v, i) => (i === qi ? oi : v)))}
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
            {correctCount === lesson.tryIt.length
              ? `מצוין, ${correctCount} מתוך ${lesson.tryIt.length}.`
              : `${correctCount} תשובות נכונות מתוך ${lesson.tryIt.length}.`}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {correctCount >= lesson.tryIt.length - 1
              ? 'הזמן לתרגל שאלות אמיתיות בנושא.'
              : 'כדאי לחזור על ההסבר והדוגמאות, ואז לנסות שוב.'}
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
                setPicked(lesson.tryIt.map(() => null));
                goTo(0);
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
      {!allAnswered && (
        <button
          type="button"
          onClick={() => goTo(page - 1)}
          className="min-h-[44px] w-full rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm cursor-pointer"
        >
          הקודם
        </button>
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
                שיעור מלא לכל נושא: הסבר מפורט לפי תתי-נושאים, דוגמאות פתורות מהקל אל רמת המבחן, טעויות נפוצות, וחמש שאלות לנסות בעצמך.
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
