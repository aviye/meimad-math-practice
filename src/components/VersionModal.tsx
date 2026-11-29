import { X } from 'lucide-react';

interface VersionModalProps {
  isOpen: boolean;
  onClose: () => void;
  isNative: boolean;
  info: { nativeVersion: string; nativeBuild: number; bundleVersion: string } | null;
  state: { kind: string; version?: string };
  onCheck: () => void;
  onApply: () => void;
  betaOn: boolean;
  onToggleBeta: (on: boolean) => void;
  runningBeta: boolean;
}

export function VersionModal({
  isOpen,
  onClose,
  isNative,
  info,
  state,
  onCheck,
  onApply,
  betaOn,
  onToggleBeta,
  runningBeta,
}: VersionModalProps) {
  if (!isOpen) return null;
  const checking = state.kind === 'checking';
  let statusText = 'עדיין לא נבדק';
  let statusTone = 'text-slate-600 dark:text-slate-300';
  if (!isNative) statusText = 'עדכונים אוטומטיים פועלים רק באפליקציית האנדרואיד';
  else if (checking) statusText = 'בודק...';
  else if (state.kind === 'up-to-date') {
    statusText = 'אתה על הגרסה העדכנית';
    statusTone = 'text-emerald-700 dark:text-emerald-400';
  } else if (state.kind === 'ready') {
    statusText = `יש עדכון חדש (${state.version}), הוא הורד ומוכן`;
    statusTone = 'text-sky-600 dark:text-sky-300';
  } else if (state.kind === 'offline') {
    statusText = 'אין חיבור לאינטרנט, לא הצלחתי לבדוק';
    statusTone = 'text-amber-700 dark:text-amber-400';
  } else if (state.kind === 'needs-newer-app') {
    statusText = 'יש גרסה חדשה שדורשת התקנה מחדש של האפליקציה (קובץ APK חדש)';
    statusTone = 'text-amber-700 dark:text-amber-400';
  } else if (state.kind === 'error') {
    statusText = 'הבדיקה לא הצליחה, נסה שוב מאוחר יותר';
    statusTone = 'text-amber-700 dark:text-amber-400';
  }
  const row = 'flex items-baseline justify-between gap-3 py-2';
  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="גרסת האפליקציה"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2.5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            גרסת האפליקציה
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגור"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 cursor-pointer hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 divide-y divide-slate-200 text-sm dark:divide-slate-800">
          <div className={row}>
            <span className="text-slate-600 dark:text-slate-400">האפליקציה המותקנת</span>
            <span className="font-bold text-slate-900 dark:text-slate-50" dir="ltr">
              {info ? `${info.nativeVersion} (${info.nativeBuild})` : '-'}
            </span>
          </div>
          <div className={row}>
            <span className="text-slate-600 dark:text-slate-400">תוכן האפליקציה (עדכון חי)</span>
            <span className="font-bold text-slate-900 dark:text-slate-50" dir="ltr">
              {info ? info.bundleVersion + (runningBeta ? ' (בטא)' : '') : '-'}
            </span>
          </div>
        </div>

        <p className={`mt-3 rounded-xl bg-white px-3 py-2.5 text-sm font-semibold dark:bg-slate-800 ${statusTone}`}>
          {statusText}
        </p>

        <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {betaOn ? 'עדכוני בטא פעילים במכשיר הזה. ' : ''}יש שני חלקים: האפליקציה עצמה (הקובץ שמותקן בטלפון) ותוכן האפליקציה, שמתעדכן לבד
          ברקע. רוב העדכונים מגיעים כעדכון חי, בלי להתקין קובץ חדש.
        </p>

        <label className="mt-3 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-800">
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
              עדכוני בטא
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              קבל גרסאות ניסיוניות לפני כולם. הן עלולות להיות לא יציבות. ההתקדמות נשמרת.
            </p>
          </div>
          <input
            type="checkbox"
            checked={betaOn}
            onChange={(e) => onToggleBeta(e.target.checked)}
            className="h-5 w-5 shrink-0 accent-sky-600 cursor-pointer"
          />
        </label>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          {state.kind === 'ready' ? (
            <button
              type="button"
              onClick={onApply}
              className="min-h-[44px] rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold text-white cursor-pointer dark:bg-sky-500"
            >
              לחץ לרענון
            </button>
          ) : (
            <button
              type="button"
              disabled={!isNative || checking}
              onClick={onCheck}
              className="min-h-[44px] rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold text-white cursor-pointer disabled:opacity-50 dark:bg-sky-500"
            >
              {checking ? 'בודק...' : 'בדוק אם יש עדכון'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
