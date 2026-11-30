import {
  DifficultyTier,
  MathTopic,
  TimerMode,
  UserProgress,
  UserSettings,
} from '../types/math';

const SETTINGS_KEY = 'meimad_math_settings_v1';
const PROGRESS_KEY = 'meimad_math_progress_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  darkMode: false,
  dailyGoal: 15,
  defaultTimerMode: TimerMode.OFF,
  defaultPerQuestionSeconds: 90,
  defaultSessionMinutes: 20,
  ttsEnabled: false, // Disabled by default so TTS never misreads math symbols or numbers
  betaChannel: false,
  hasCompletedTutorial: false,
  lastSeenNewsId: null,
  lessonPromptDismissed: {},
};

export function createInitialProgress(): UserProgress {
  return {
    totalAnswered: 0,
    totalCorrect: 0,
    personalBestAccuracy: 0,
    personalBestExamScore: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: null,
    dailyHistory: {},
    tierStats: {
      [DifficultyTier.VERY_EASY]: { answered: 0, correct: 0 },
      [DifficultyTier.EASY]: { answered: 0, correct: 0 },
      [DifficultyTier.MEIMAD]: { answered: 0, correct: 0 },
    },
    topicStats: {
      [MathTopic.ARITHMETIC]: { answered: 0, correct: 0 },
      [MathTopic.ALGEBRA]: { answered: 0, correct: 0 },
      [MathTopic.WORD_PROBLEMS]: { answered: 0, correct: 0 },
      [MathTopic.GEOMETRY]: { answered: 0, correct: 0 },
      [MathTopic.DATA_SEQUENCES]: { answered: 0, correct: 0 },
    },
    mistakes: {},
    masteredMistakeIds: [],
    seenQuestionIds: [],
    recentSessions: [],
  };
}

function sanitizeDismissed(raw: unknown): Partial<Record<MathTopic, number>> {
  const out: Partial<Record<MathTopic, number>> = {};
  if (raw && typeof raw === 'object') {
    for (const topic of Object.values(MathTopic)) {
      const v = (raw as Record<string, unknown>)[topic];
      if (typeof v === 'number' && Number.isFinite(v)) out[topic] = v;
    }
  }
  return out;
}

export function loadSettings(): UserSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      // Respect OS dark preference on very first launch
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      return { ...DEFAULT_SETTINGS, darkMode: Boolean(prefersDark) };
    }
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      dailyGoal: Math.min(60, Math.max(5, Number(parsed.dailyGoal) || DEFAULT_SETTINGS.dailyGoal)),
      ttsEnabled: Boolean(parsed.ttsEnabled),
      betaChannel: Boolean(parsed.betaChannel),
      hasCompletedTutorial: Boolean(parsed.hasCompletedTutorial),
      lastSeenNewsId: typeof parsed.lastSeenNewsId === 'string' ? parsed.lastSeenNewsId : null,
      lessonPromptDismissed: sanitizeDismissed(parsed.lessonPromptDismissed),
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadProgress(): UserProgress {
  const base = createInitialProgress();
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...base,
      ...parsed,
      dailyHistory: parsed.dailyHistory ?? base.dailyHistory,
      tierStats: {
        ...base.tierStats,
        ...(parsed.tierStats ?? {}),
      },
      topicStats: {
        ...base.topicStats,
        ...(parsed.topicStats ?? {}),
      },
      mistakes: parsed.mistakes ?? {},
      seenQuestionIds: Array.isArray(parsed.seenQuestionIds)
        ? parsed.seenQuestionIds.filter((id): id is string => typeof id === 'string')
        : [],
      masteredMistakeIds: Array.isArray(parsed.masteredMistakeIds)
        ? parsed.masteredMistakeIds
        : [],
      recentSessions: Array.isArray(parsed.recentSessions)
        ? parsed.recentSessions
        : [],
    };
  } catch {
    return base;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearProgress(): UserProgress {
  const fresh = createInitialProgress();
  saveProgress(fresh);
  return fresh;
}
