import { ArrowLeft, Sparkles } from 'lucide-react';

/**
 * Release notes shown once to existing users after an update.
 * To announce a new change: add an entry at the top with a new id.
 * Users who have not seen that id yet see the newest entry.
 */
export interface NewsEntry {
  id: string;
  titleHe: string;
  bulletsHe: string[];
}

export const NEWS: NewsEntry[] = [
  {
    id: 'help-lessons-2',
    titleHe: 'חדש: שיעורי עזר',
    bulletsHe: [
      'שיעור מפורט לכל נושא: חשבון ושברים, אלגברה, בעיות מילוליות, גאומטריה, סדרות ונתונים.',
      'כל שיעור מחולק לתתי-נושאים, עם דוגמאות פתורות מהקל אל רמת המבחן.',
      'בכל נושא יש חלק "טעויות נפוצות", ואחריו חמש שאלות לנסות בעצמך עם משוב מיידי.',
      'הכפתור "שיעורי עזר" נמצא במסך התרגול ובתוך דף הנוסחאות. אם יש לך 3 טעויות פתוחות באותו נושא, האפליקציה תציע לך לחזור על החומר.',
    ],
  },
  {
    id: 'android-app-1',
    titleHe: 'מה חדש באפליקציה',
    bulletsHe: [
      'האפליקציה זמינה עכשיו גם כאפליקציית אנדרואיד, עם עדכונים אוטומטיים.',
      'התשובות הנכונות כבר לא תמיד באותו מקום: סדר התשובות מעורבב בכל תרגול.',
      'שאלות שטעית בהן חוזרות עד שעונים עליהן נכון פעמיים ברצף.',
      'יש הדרכה קצרה שמסבירה את המסכים. אפשר להפעיל אותה שוב בכל רגע מההגדרות.',
    ],
  },
];

export const LATEST_NEWS_ID = NEWS[0].id;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onOpenTutorial: () => void;
}

export function WhatsNewModal({ isOpen, onClose, onOpenTutorial }: Props) {
  if (!isOpen) return null;
  const entry = NEWS[0];
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={entry.titleHe}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl border border-sky-200 bg-white p-6 shadow-2xl dark:border-sky-900 dark:bg-slate-900">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
          <Sparkles className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-center text-xl font-bold text-slate-900 dark:text-slate-50">
          {entry.titleHe}
        </h2>
        <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {entry.bulletsHe.map((b) => (
            <li key={b} className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-600" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={onOpenTutorial}
          className="mt-6 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-3 text-base font-bold text-white cursor-pointer hover:bg-sky-700"
        >
          <span>הצג לי את ההדרכה</span>
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onClose}
          className="mt-2 flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold text-sky-800 cursor-pointer hover:underline dark:text-sky-300"
        >
          הבנתי, תודה
        </button>
      </div>
    </div>
  );
}
