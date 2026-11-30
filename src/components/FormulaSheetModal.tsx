import { BookOpen, GraduationCap, X } from 'lucide-react';
import React from 'react';
import { MEIMAD_FORMULA_SHEET } from '../data/topicsAndFormulas';
import { MathText } from './MathText';

interface FormulaSheetModalProps {
  open: boolean;
  onClose: () => void;
  onOpenLessons?: () => void;
}

export const FormulaSheetModal: React.FC<FormulaSheetModalProps> = ({ open, onClose, onOpenLessons }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/50 backdrop-blur-sm p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="דף נוסחאות דיגיטלי"
    >
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-t-3xl md:rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="md:hidden w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-3" />
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              דף נוסחאות — הכנה למבחן מימ״ד
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגירת דף הנוסחאות"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-6">
          {onOpenLessons && (
            <button
              type="button"
              onClick={onOpenLessons}
              className="min-h-[48px] w-full rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50/70 dark:bg-sky-950/30 px-4 text-sm font-semibold text-sky-800 dark:text-sky-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              <span>לא מבין נושא? שיעורי עזר</span>
            </button>
          )}
          {MEIMAD_FORMULA_SHEET.map((category) => (
            <section key={category.title}>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
                {category.title}
              </h3>
              <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/70 dark:bg-slate-950/50">
                {category.items.map((item) => (
                  <div
                    key={item.name}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3"
                  >
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {item.name}
                    </span>
                    <div className="text-base text-slate-900 dark:text-slate-100">
                      <MathText text={item.formula} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
