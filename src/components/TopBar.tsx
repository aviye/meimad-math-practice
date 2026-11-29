import { Moon, Sun } from 'lucide-react';
import React from 'react';
import { AppTab } from '../types/math';

interface TopBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  mistakeCount: number;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  inSession: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  mistakeCount,
  darkMode,
  onToggleDarkMode,
  inSession,
}) => {
  const navItems: Array<{ id: AppTab; label: string }> = [
    { id: AppTab.PRACTICE, label: 'תרגול' },
    { id: AppTab.EXAM, label: 'מבחן מימ״ד' },
    {
      id: AppTab.MISTAKES,
      label: mistakeCount > 0 ? `טעויות (${mistakeCount})` : 'טעויות',
    },
    { id: AppTab.PROGRESS, label: 'התקדמות והגדרות' },
  ];

  return (
    <header className="safe-area-top sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 md:px-6 h-[52px] md:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => !inSession && onSelectTab(AppTab.PRACTICE)}
          className={`text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-md ${
            inSession ? 'cursor-default' : 'cursor-pointer'
          }`}
        >
          מימ״ד מתמטיקה
        </button>

        {/* Zone 2: 4 clean single-line navigation links (hidden on mobile; mobile uses bottom tab bar) */}
        {!inSession ? (
          <nav
            aria-label="ניווט ראשי"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  data-tour={`nav-${item.id}`}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`py-1.5 whitespace-nowrap shrink-0 transition-colors border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-t-sm ${
                    isActive
                      ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-400 font-semibold'
                      : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        ) : (
          <div className="hidden md:block text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap">
            מצב פעיל
          </div>
        )}

        {/* Zone 3: Single primary utility action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'מעבר למצב בהיר' : 'מעבר למצב כהה'}
            className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-medium flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          >
            {darkMode ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>מצב בהיר</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-600" />
                <span>מצב כהה</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
