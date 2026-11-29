import { BarChart3, BookOpen, Clock, RotateCcw } from 'lucide-react';
import React from 'react';
import { AppTab } from '../types/math';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  mistakeCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  mistakeCount,
}) => {
  const tabs: Array<{
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: AppTab.PRACTICE, label: 'תרגול', icon: BookOpen },
    { id: AppTab.EXAM, label: 'מבחן', icon: Clock },
    {
      id: AppTab.MISTAKES,
      label: mistakeCount > 0 ? `טעויות (${mistakeCount})` : 'טעויות',
      icon: RotateCcw,
    },
    { id: AppTab.PROGRESS, label: 'התקדמות', icon: BarChart3 },
  ];

  return (
    <nav
      aria-label="ניווט תחתון"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
    >
      <div className="grid grid-cols-4 h-16 items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              data-tour={`nav-${tab.id}`}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 px-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                active
                  ? 'text-sky-700 dark:text-sky-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] leading-none whitespace-nowrap truncate max-w-full">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
