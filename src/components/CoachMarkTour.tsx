import { useCallback, useLayoutEffect, useMemo, useState } from 'react';

interface TourStep {
  target: string;
  title: string;
  text: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    target: 'tier',
    title: 'רמת קושי',
    text: 'מתחילים ב"קל מאוד" ועולים בהדרגה. "רמת מבחן מימ״ד" היא הרמה של המבחן האמיתי.',
  },
  {
    target: 'topic',
    title: 'נושא',
    text: 'אפשר לתרגל את כל הנושאים יחד או להתמקד בנושא אחד, למשל אחוזים או גאומטריה.',
  },
  {
    target: 'start',
    title: 'התחלת תרגול',
    text: 'אחרי כל תשובה רואים מיד אם צדקת, ואיך פותרים את התרגיל צעד אחר צעד.',
  },
  {
    target: 'formulas',
    title: 'דף נוסחאות',
    text: 'כל הנוסחאות החשובות במקום אחד. בסימולציית מבחן הוא נסגר, כמו במבחן האמיתי.',
  },
  {
    target: 'lessons',
    title: 'שיעורי עזר',
    text: 'לא מבין נושא? יש שיעור קצר לכל נושא, עם דוגמה פתורה ושתי שאלות לנסות בעצמך.',
  },
  {
    target: 'goal',
    title: 'יעד יומי ורצף',
    text: 'כל שאלה שעונים עליה מקדמת את היעד היומי. תרגול בכל יום בונה רצף. את היעד אפשר לשנות בהגדרות.',
  },
  {
    target: 'nav-exam',
    title: 'מבחן מימ״ד',
    text: 'סימולציה עם שעון, בלי משוב עד ההגשה, ושאלות שעולות ברמת הקושי. הציון והפתרונות מופיעים בסוף.',
  },
  {
    target: 'nav-mistakes',
    title: 'טעויות',
    text: 'שאלות שטעית בהן נשמרות כאן. עונים נכון פעמיים ברצף והשאלה נחשבת "נקלטה" ויוצאת מהרשימה.',
  },
  {
    target: 'nav-progress',
    title: 'התקדמות והגדרות',
    text: 'דיוק לפי רמה ונושא, פעילות שבועית, יעד יומי, מצב כהה, הקראה, עדכוני גרסה, ואפשר גם להפעיל מחדש את ההדרכה.',
  },
];

interface CoachMarkTourProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function findTarget(name: string): HTMLElement | null {
  // The same target can exist twice (mobile bar and desktop bar); take the visible one.
  const all = document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`);
  for (const el of Array.from(all)) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

export function CoachMarkTour({ isOpen, onClose }: CoachMarkTourProps) {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [viewport, setViewport] = useState({ w: 0, h: 0 });
  const [steps, setSteps] = useState<TourStep[]>([]);

  // Decide which steps to show when the tour opens (skip controls that are
  // not on screen right now, e.g. no timer in review mode).
  useLayoutEffect(() => {
    if (!isOpen) return;
    setSteps(TOUR_STEPS.filter((s) => findTarget(s.target)));
    setIndex(0);
  }, [isOpen]);

  const step = steps[index];

  const measure = useCallback(() => {
    setViewport({ w: window.innerWidth, h: window.innerHeight });
    if (!step) return;
    const el = findTarget(step.target);
    if (!el) {
      setRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
  }, [step]);

  useLayoutEffect(() => {
    if (!isOpen || !step) return;
    const el = findTarget(step.target);
    el?.scrollIntoView({ block: 'center', inline: 'nearest' });
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [isOpen, step, measure]);

  const popupStyle = useMemo(() => {
    const width = Math.min(300, viewport.w - 24);
    if (!rect) {
      return { width, top: Math.max(12, viewport.h / 2 - 90), left: (viewport.w - width) / 2 };
    }
    const estHeight = 190;
    const spaceBelow = viewport.h - (rect.top + rect.height);
    const placeBelow = spaceBelow >= estHeight + 16 || rect.top < estHeight + 16;
    const top = placeBelow
      ? Math.min(rect.top + rect.height + 12, viewport.h - estHeight - 8)
      : rect.top - estHeight - 12;
    const center = rect.left + rect.width / 2;
    const left = Math.max(12, Math.min(center - width / 2, viewport.w - width - 12));
    return { width, top: Math.max(8, top), left };
  }, [rect, viewport]);

  if (!isOpen || steps.length === 0 || !step) return null;

  const isLast = index === steps.length - 1;

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-label="הדרכה למשתמש חדש" dir="rtl">
      {/* Blocks taps on the app underneath while the tour is open */}
      <div className="absolute inset-0" />
      {rect ? (
        <div
          className="pointer-events-none absolute rounded-xl"
          style={{
            top: rect.top - 4,
            left: rect.left - 4,
            width: rect.width + 8,
            height: rect.height + 8,
            boxShadow: '0 0 0 3px #fbbf24, 0 0 0 9999px rgba(0,0,0,0.6)',
          }}
        />
      ) : (
        <div className="pointer-events-none absolute inset-0 bg-black/55" />
      )}

      <div
        className="absolute rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        style={popupStyle}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">{step.title}</h2>
          <span dir="ltr" className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
            {index + 1} / {steps.length}
          </span>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {step.text}
        </p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-lg px-2 text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer dark:text-slate-400 dark:hover:text-slate-200"
          >
            דלג על ההדרכה
          </button>
          <div className="flex items-center gap-2">
            {index > 0 && (
              <button
                type="button"
                onClick={() => setIndex((i) => i - 1)}
                className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                הקודם
              </button>
            )}
            <button
              type="button"
              onClick={() => (isLast ? onClose() : setIndex((i) => i + 1))}
              className="min-h-[40px] rounded-lg bg-sky-600 px-4 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer dark:bg-sky-500"
            >
              {isLast ? 'סיום' : 'הבא'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
