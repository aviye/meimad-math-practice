// Headless tests for the practice engine. Run: npm test
import { QUESTION_BANK } from '../src/data/questions';
import {
  MASTERY_REQUIRED_CORRECT,
  buildQuestionSet,
  getEffectiveStreak,
  getLocalDateKey,
  getPreviousDateKey,
  recordSessionOutcome,
  shuffleOptions,
} from '../src/services/mathEngine';
import { createInitialProgress } from '../src/services/storage';
import {
  ActiveSessionConfig, AnswerRecord, DifficultyTier, MathTopic, Question, SessionMode, TimerMode,
} from '../src/types/math';

let failed = 0;
function ok(name: string, cond: boolean, extra = '') {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`);
  if (!cond) failed++;
}

const cfg = (over: Partial<ActiveSessionConfig> = {}): ActiveSessionConfig => ({
  mode: SessionMode.PRACTICE, tier: DifficultyTier.VERY_EASY, topic: 'all', questionCount: 10,
  timerMode: TimerMode.OFF, timerDurationSeconds: 0, ...over,
});
const answer = (q: Question, correct: boolean): AnswerRecord => ({
  questionId: q.id, selectedIndex: correct ? q.correctIndex : (q.correctIndex + 1) % 4,
  isCorrect: correct, timeSpentSeconds: 5, flagged: false,
});

// option shuffling keeps the key and spreads positions
{
  const pos = [0, 0, 0, 0]; let broken = 0;
  for (let r = 0; r < 100; r++) for (const q of QUESTION_BANK) {
    const s = shuffleOptions(q); pos[s.correctIndex]++;
    if (s.options[s.correctIndex] !== q.options[q.correctIndex]) broken++;
    if (new Set(s.options).size !== 4) broken++;
  }
  ok('shuffle keeps the correct answer text on the key', broken === 0);
  const total = pos.reduce((a, b) => a + b, 0);
  ok('every answer position is used about equally', pos.every((n) => n / total > 0.2 && n / total < 0.3), pos.join(','));
}
// building sets
{
  const p = createInitialProgress();
  const set = buildQuestionSet(cfg({ tier: DifficultyTier.EASY, topic: MathTopic.GEOMETRY, questionCount: 99 }), p);
  ok('tier+topic filter, capped by pool', set.length > 0 && set.every((q) => q.tier === 'easy' && q.topic === 'geometry'));
  const exam = buildQuestionSet(cfg({ mode: SessionMode.EXAM, tier: 'mixed', questionCount: 18 }), p);
  ok('mixed exam goes easy to hard', exam.length === 18 && exam[0].tier === 'very_easy' && exam[17].tier === 'meimad');
  ok('empty mistakes list gives no session', buildQuestionSet(cfg({ mode: SessionMode.MISTAKES }), p).length === 0);
}
// mistakes mastery loop
{
  let p = createInitialProgress();
  const q = QUESTION_BANK[0];
  p = recordSessionOutcome(p, cfg(), [q], [answer(q, false)], 10).nextProgress;
  ok('wrong answer lands in mistakes', p.mistakes[q.id]?.wrongCount === 1);
  p = recordSessionOutcome(p, cfg(), [q], [answer(q, false)], 10).nextProgress;
  ok('wrong again raises wrongCount', p.mistakes[q.id].wrongCount === 2);
  p = recordSessionOutcome(p, cfg(), [q], [answer(q, true)], 10).nextProgress;
  ok('one correct is not enough', !!p.mistakes[q.id] && p.mistakes[q.id].consecutiveCorrect === 1);
  p = recordSessionOutcome(p, cfg(), [q], [answer(q, false)], 10).nextProgress;
  ok('a wrong answer resets the streak of corrects', p.mistakes[q.id].consecutiveCorrect === 0);
  for (let i = 0; i < MASTERY_REQUIRED_CORRECT - 1; i++) p = recordSessionOutcome(p, cfg(), [q], [answer(q, true)], 10).nextProgress;
  const last = recordSessionOutcome(p, cfg(), [q], [answer(q, true)], 10);
  ok('two correct in a row graduates the question', !last.nextProgress.mistakes[q.id] && last.nextProgress.masteredMistakeIds.includes(q.id) && last.summary.newlyMasteredIds.includes(q.id));
  const rev = buildQuestionSet(cfg({ mode: SessionMode.MISTAKES }), p);
  ok('review session serves only open mistakes', rev.length === 1 && rev[0].id === q.id);
}
// stats, daily history, streak
{
  let p = createInitialProgress();
  const qs = QUESTION_BANK.slice(0, 5);
  const r = recordSessionOutcome(p, cfg(), qs, qs.map((q, i) => answer(q, i < 4)), 60);
  p = r.nextProgress;
  ok('totals and accuracy', p.totalAnswered === 5 && p.totalCorrect === 4 && r.summary.accuracy === 80);
  ok('personal best needs 5+ answers', r.summary.isNewPersonalBest && p.personalBestAccuracy === 80);
  ok('daily history is recorded', p.dailyHistory[getLocalDateKey()].answered === 5);
  ok('streak starts at 1', getEffectiveStreak(p) === 1);
  const stale = { ...p, lastActiveDate: '2000-01-01', currentStreak: 7 };
  ok('old streak counts as 0', getEffectiveStreak(stale) === 0);
  const yest = { ...p, lastActiveDate: getPreviousDateKey(getLocalDateKey()), currentStreak: 3 };
  ok('yesterday keeps the streak alive', getEffectiveStreak(yest) === 3);
  const next = recordSessionOutcome(yest, cfg(), qs, qs.map((q) => answer(q, true)), 30).nextProgress;
  ok('playing today extends the streak', next.currentStreak === 4 && next.longestStreak >= 4);
}
console.log(failed ? `\n${failed} FAILED` : '\nAll engine tests passed');
process.exit(failed ? 1 : 0);
