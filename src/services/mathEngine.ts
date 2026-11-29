import { QUESTION_BANK } from '../data/questions';
import {
  ActiveSessionConfig,
  AnswerRecord,
  DifficultyTier,
  MathTopic,
  Question,
  SessionMode,
  SessionSummary,
  UserProgress,
} from '../types/math';

export const MASTERY_REQUIRED_CORRECT = 2;

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateKey(dt);
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Returns a copy of the question with options in random order and correctIndex remapped.
 * The question bank stores answers in authoring order, which is heavily biased
 * (never option 4, mostly option 2), so every session reshuffles them.
 */
export function shuffleOptions(q: Question): Question {
  const order = shuffleArray([0, 1, 2, 3]);
  const options = order.map((i) => q.options[i]) as Question['options'];
  const correctIndex = order.indexOf(q.correctIndex) as Question['correctIndex'];
  return { ...q, options, correctIndex };
}

export function buildQuestionSet(
  config: ActiveSessionConfig,
  progress: UserProgress
): Question[] {
  return buildRawQuestionSet(config, progress).map(shuffleOptions);
}

function buildRawQuestionSet(
  config: ActiveSessionConfig,
  progress: UserProgress
): Question[] {
  if (config.mode === SessionMode.MISTAKES) {
    const mistakeIds = Object.keys(progress.mistakes);
    const mistakeQuestions = QUESTION_BANK.filter((q) => mistakeIds.includes(q.id));
    // Prioritize questions with higher wrong counts first, then shuffle ties
    const sorted = shuffleArray(mistakeQuestions).sort((a, b) => {
      const ma = progress.mistakes[a.id];
      const mb = progress.mistakes[b.id];
      return (mb?.wrongCount ?? 0) - (ma?.wrongCount ?? 0);
    });
    return sorted.slice(0, config.questionCount);
  }

  let pool = QUESTION_BANK.filter((q) => {
    const tierMatch = config.tier === 'mixed' || q.tier === config.tier;
    const topicMatch = config.topic === 'all' || q.topic === config.topic;
    return tierMatch && topicMatch;
  });

  if (config.mode === SessionMode.EXAM && config.tier === 'mixed') {
    // Progressive Meimad-style ordering: very_easy -> easy -> meimad
    const ve = shuffleArray(pool.filter((q) => q.tier === DifficultyTier.VERY_EASY));
    const ea = shuffleArray(pool.filter((q) => q.tier === DifficultyTier.EASY));
    const me = shuffleArray(pool.filter((q) => q.tier === DifficultyTier.MEIMAD));
    const perTier = Math.max(1, Math.floor(config.questionCount / 3));
    const selected = [
      ...ve.slice(0, perTier),
      ...ea.slice(0, perTier),
      ...me.slice(0, config.questionCount - perTier * 2),
    ];
    return selected.slice(0, config.questionCount);
  }

  pool = shuffleArray(pool);
  return pool.slice(0, Math.min(config.questionCount, pool.length));
}

export function getEffectiveStreak(progress: UserProgress): number {
  if (!progress.lastActiveDate || progress.currentStreak === 0) return 0;
  const today = getLocalDateKey();
  const yesterday = getPreviousDateKey(today);
  if (progress.lastActiveDate === today || progress.lastActiveDate === yesterday) {
    return progress.currentStreak;
  }
  return 0;
}

export function getTodayAnsweredCount(progress: UserProgress): number {
  const today = getLocalDateKey();
  return progress.dailyHistory[today]?.answered ?? 0;
}

export function getLast7DaysActivity(
  progress: UserProgress
): Array<{ dateKey: string; label: string; answered: number; correct: number }> {
  const hebrewDays = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
  const result: Array<{ dateKey: string; label: string; answered: number; correct: number }> = [];
  const now = new Date();
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = getLocalDateKey(d);
    const entry = progress.dailyHistory[key];
    result.push({
      dateKey: key,
      label: hebrewDays[d.getDay()],
      answered: entry?.answered ?? 0,
      correct: entry?.correct ?? 0,
    });
  }
  return result;
}

export function recordSessionOutcome(
  prev: UserProgress,
  config: ActiveSessionConfig,
  questions: Question[],
  answers: AnswerRecord[],
  totalElapsedSeconds: number
): { nextProgress: UserProgress; summary: SessionSummary } {
  const today = getLocalDateKey();
  const yesterday = getPreviousDateKey(today);
  const nowIso = new Date().toISOString();

  const next: UserProgress = {
    ...prev,
    dailyHistory: { ...prev.dailyHistory },
    tierStats: {
      [DifficultyTier.VERY_EASY]: { ...prev.tierStats[DifficultyTier.VERY_EASY] },
      [DifficultyTier.EASY]: { ...prev.tierStats[DifficultyTier.EASY] },
      [DifficultyTier.MEIMAD]: { ...prev.tierStats[DifficultyTier.MEIMAD] },
    },
    topicStats: {
      [MathTopic.ARITHMETIC]: { ...prev.topicStats[MathTopic.ARITHMETIC] },
      [MathTopic.ALGEBRA]: { ...prev.topicStats[MathTopic.ALGEBRA] },
      [MathTopic.WORD_PROBLEMS]: { ...prev.topicStats[MathTopic.WORD_PROBLEMS] },
      [MathTopic.GEOMETRY]: { ...prev.topicStats[MathTopic.GEOMETRY] },
      [MathTopic.DATA_SEQUENCES]: { ...prev.topicStats[MathTopic.DATA_SEQUENCES] },
    },
    mistakes: { ...prev.mistakes },
    masteredMistakeIds: [...prev.masteredMistakeIds],
    recentSessions: [...prev.recentSessions],
  };

  let correctCount = 0;
  const newlyMasteredIds: string[] = [];

  answers.forEach((ans) => {
    const question = questions.find((q) => q.id === ans.questionId);
    if (!question) return;

    next.totalAnswered += 1;
    next.tierStats[question.tier].answered += 1;
    next.topicStats[question.topic].answered += 1;

    if (ans.isCorrect) {
      correctCount += 1;
      next.totalCorrect += 1;
      next.tierStats[question.tier].correct += 1;
      next.topicStats[question.topic].correct += 1;

      if (next.mistakes[question.id]) {
        const updatedConsecutive = next.mistakes[question.id].consecutiveCorrect + 1;
        if (updatedConsecutive >= MASTERY_REQUIRED_CORRECT) {
          delete next.mistakes[question.id];
          if (!next.masteredMistakeIds.includes(question.id)) {
            next.masteredMistakeIds.push(question.id);
          }
          newlyMasteredIds.push(question.id);
        } else {
          next.mistakes[question.id] = {
            ...next.mistakes[question.id],
            consecutiveCorrect: updatedConsecutive,
          };
        }
      }
    } else {
      const existing = next.mistakes[question.id];
      next.mistakes[question.id] = {
        questionId: question.id,
        wrongCount: (existing?.wrongCount ?? 0) + 1,
        consecutiveCorrect: 0,
        lastMissedAt: nowIso,
      };
    }
  });

  // Update daily history
  const prevDaily = next.dailyHistory[today] ?? { date: today, answered: 0, correct: 0 };
  next.dailyHistory[today] = {
    date: today,
    answered: prevDaily.answered + answers.length,
    correct: prevDaily.correct + correctCount,
  };

  // Update daily streak
  if (answers.length > 0) {
    if (prev.lastActiveDate === today) {
      next.currentStreak = Math.max(1, prev.currentStreak);
    } else if (prev.lastActiveDate === yesterday) {
      next.currentStreak = prev.currentStreak + 1;
    } else {
      next.currentStreak = 1;
    }
    next.longestStreak = Math.max(next.longestStreak, next.currentStreak);
    next.lastActiveDate = today;
  }

  const accuracy =
    answers.length > 0 ? Math.round((correctCount / answers.length) * 100) : 0;

  let isNewPersonalBest = false;
  if (answers.length >= 5 && accuracy > prev.personalBestAccuracy) {
    next.personalBestAccuracy = accuracy;
    isNewPersonalBest = true;
  }
  if (config.mode === SessionMode.EXAM && accuracy > prev.personalBestExamScore) {
    next.personalBestExamScore = accuracy;
    isNewPersonalBest = true;
  }

  next.recentSessions = [
    {
      id: `sess_${Date.now()}`,
      mode: config.mode,
      tier: config.tier,
      topic: config.topic,
      totalQuestions: answers.length,
      correctCount,
      accuracy,
      elapsedSeconds: totalElapsedSeconds,
      completedAt: nowIso,
    },
    ...next.recentSessions,
  ].slice(0, 20);

  return {
    nextProgress: next,
    summary: {
      config,
      questions,
      answers,
      totalElapsedSeconds,
      correctCount,
      accuracy,
      isNewPersonalBest,
      newlyMasteredIds,
    },
  };
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
