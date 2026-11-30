export enum DifficultyTier {
  VERY_EASY = 'very_easy',
  EASY = 'easy',
  MEIMAD = 'meimad',
}

export enum MathTopic {
  ARITHMETIC = 'arithmetic',
  ALGEBRA = 'algebra',
  WORD_PROBLEMS = 'word_problems',
  GEOMETRY = 'geometry',
  DATA_SEQUENCES = 'data_sequences',
}

export enum SessionMode {
  PRACTICE = 'practice',
  EXAM = 'exam',
  MISTAKES = 'mistakes',
}

export enum TimerMode {
  OFF = 'off',
  PER_QUESTION = 'per_question',
  SESSION = 'session',
}

export enum AppTab {
  PRACTICE = 'practice',
  EXAM = 'exam',
  MISTAKES = 'mistakes',
  PROGRESS = 'progress',
}

export type DiagramSpec =
  | {
      type: 'right_triangle';
      legA: string;
      legB: string;
      hypotenuse: string;
      labels?: { a?: string; b?: string; c?: string };
    }
  | {
      type: 'isosceles_triangle';
      base: string;
      side: string;
      topAngle?: string;
      baseAngle?: string;
    }
  | {
      type: 'rectangle';
      width: string;
      height: string;
      diagonal?: string;
    }
  | {
      type: 'circle';
      radius?: string;
      diameter?: string;
    }
  | {
      type: 'trapezoid';
      topBase: string;
      bottomBase: string;
      height: string;
    }
  | {
      type: 'bar_chart';
      title: string;
      yAxisLabel: string;
      bars: Array<{ label: string; value: number }>;
    }
  | {
      type: 'data_table';
      title: string;
      headers: string[];
      rows: string[][];
    };

export interface Question {
  id: string;
  tier: DifficultyTier;
  topic: MathTopic;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationSteps: string[];
  formulaHint?: string;
  diagram?: DiagramSpec;
}

export interface MistakeEntry {
  questionId: string;
  wrongCount: number;
  consecutiveCorrect: number;
  lastMissedAt: string;
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD local date
  answered: number;
  correct: number;
}

export interface SessionResultRecord {
  id: string;
  mode: SessionMode;
  tier: DifficultyTier | 'mixed';
  topic: MathTopic | 'all';
  totalQuestions: number;
  correctCount: number;
  accuracy: number;
  elapsedSeconds: number;
  completedAt: string;
}

export interface UserSettings {
  darkMode: boolean;
  dailyGoal: number;
  defaultTimerMode: TimerMode;
  defaultPerQuestionSeconds: number;
  defaultSessionMinutes: number;
  ttsEnabled: boolean; // Disabled by default to prevent misreading math symbols/numbers
  betaChannel: boolean; // Receive beta live updates (Android app only)
  hasCompletedTutorial: boolean;
  lastSeenNewsId: string | null; // last "what's new" entry the user has seen
  /** Per topic: open-mistake count when the lesson suggestion was dismissed. */
  lessonPromptDismissed: Partial<Record<MathTopic, number>>;
}

export interface TierStats {
  answered: number;
  correct: number;
}

export interface TopicStats {
  answered: number;
  correct: number;
}

export interface UserProgress {
  totalAnswered: number;
  totalCorrect: number;
  personalBestAccuracy: number;
  personalBestExamScore: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  dailyHistory: Record<string, DailyActivity>;
  tierStats: Record<DifficultyTier, TierStats>;
  topicStats: Record<MathTopic, TopicStats>;
  mistakes: Record<string, MistakeEntry>;
  masteredMistakeIds: string[];
  /** Practice questions already served in the current cycle (cleared per pool once the whole pool was seen). */
  seenQuestionIds: string[];
  recentSessions: SessionResultRecord[];
}

export interface ActiveSessionConfig {
  mode: SessionMode;
  tier: DifficultyTier | 'mixed';
  topic: MathTopic | 'all';
  questionCount: number;
  timerMode: TimerMode;
  timerDurationSeconds: number;
}

export interface AnswerRecord {
  questionId: string;
  selectedIndex: number | null;
  isCorrect: boolean;
  timeSpentSeconds: number;
  flagged: boolean;
}

export interface SessionSummary {
  config: ActiveSessionConfig;
  questions: Question[];
  answers: AnswerRecord[];
  totalElapsedSeconds: number;
  correctCount: number;
  accuracy: number;
  isNewPersonalBest: boolean;
  newlyMasteredIds: string[];
}
