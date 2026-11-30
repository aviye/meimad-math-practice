import { GraduationCap, X } from 'lucide-react';
import React from 'react';
import { TOPIC_META } from '../data/topicsAndFormulas';
import { MathTopic } from '../types/math';

interface LessonPromptProps {
  topic: MathTopic;
  openMistakes: number;
  onOpenLesson: () => void;
  onDismiss: () => void;
}

/** Suggests the topic lesson once a student has 3+ open mistakes in the same topic. */
export const LessonPrompt: React.FC<LessonPromptProps> = ({ topic, openMistakes, onOpenLesson, onDismiss }) => (
  <div
    role="status"
    className="mb-6 flex items-start gap-3 rounded-2xl border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/40 p-4"
  >
    <GraduationCap className="mt-0.5 h-6 w-6 shrink-0 text-sky-600 dark:text-sky-400" />
    <div className="min-w-0 flex-1">
      <div className="text-sm font-bold text-slate-900 dark:text-slate-100">רוצה לחזור על החומר?</div>
      <p className="mt-0.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        יש לך {openMistakes} טעויות פתוחות ב{TOPIC_META[topic].shortLabel}. שיעור קצר בנושא יכול לעזור.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onOpenLesson}
          className="min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-700 px-4 text-sm font-bold text-white cursor-pointer"
        >
          לשיעור
        </button>
        <button
          type="button"
          onClick={onDismiss}
          className="min-h-[44px] rounded-xl px-3 text-sm font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
        >
          לא עכשיו
        </button>
      </div>
    </div>
    <button
      type="button"
      onClick={onDismiss}
      aria-label="סגירת ההצעה"
      className="min-h-[44px] min-w-[44px] -mt-2 -ms-2 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
    >
      <X className="h-4 w-4" />
    </button>
  </div>
);
