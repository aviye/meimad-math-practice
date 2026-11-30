// Headless tests for the practice engine. Run: npm test
import { QUESTION_BANK } from '../src/data/questions';
import {
  MASTERY_REQUIRED_CORRECT,
  buildQuestionSet,
  countUnseen,
  getPool,
  getOpenMistakesByTopic,
  pickLessonPrompt,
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
// no-repeat cycling
{
  const tier = DifficultyTier.EASY;
  const topic = MathTopic.GEOMETRY;
  const pool = getPool(tier, topic);
  const run = (p: ReturnType<typeof createInitialProgress>, n: number) => {
    const set = buildQuestionSet(cfg({ tier, topic, questionCount: n }), p);
    const r = recordSessionOutcome(p, cfg({ tier, topic, questionCount: n }), set, set.map((q) => answer(q, true)), 10);
    return { set, p: r.nextProgress };
  };
  const n = 3;
  let p = createInitialProgress();
  const seenIds: string[] = [];
  let repeatInCycle = false;
  const cycles = Math.floor(pool.length / n);
  for (let i = 0; i < cycles; i++) {
    const r = run(p, n); p = r.p;
    for (const q of r.set) { if (seenIds.includes(q.id)) repeatInCycle = true; seenIds.push(q.id); }
  }
  ok('no question repeats before the pool is used up', !repeatInCycle && seenIds.length === cycles * n, `pool=${pool.length}`);
  ok('seen count matches', countUnseen(p, tier, topic) === pool.length - cycles * n);
  // drain completely: with pool size not divisible, the wrap serves leftovers first, then repeats
  const leftover = new Set(pool.map((q) => q.id)); seenIds.forEach((id) => leftover.delete(id));
  const wrap = run(p, n);
  ok('after a partial cycle the unseen questions come first', [...leftover].every((id) => wrap.set.some((q) => q.id === id)));
  ok('wrap-around still returns the requested count', wrap.set.length === Math.min(n, pool.length));
  // complete cycle resets
  let q2 = createInitialProgress();
  q2 = run(q2, pool.length).p;
  ok('finishing the whole pool starts a fresh cycle', countUnseen(q2, tier, topic) === pool.length);
  // other pools unaffected
  const other = getPool(DifficultyTier.EASY, MathTopic.ALGEBRA);
  let q3 = run(createInitialProgress(), 2).p;
  ok('seen ids of one topic do not hide another topic', countUnseen(q3, DifficultyTier.EASY, MathTopic.ALGEBRA) === other.length);
  // mistakes and exam do not consume the seen set
  const mp = recordSessionOutcome(createInitialProgress(), cfg({ mode: SessionMode.EXAM, tier: 'mixed' }), QUESTION_BANK.slice(0, 3), QUESTION_BANK.slice(0, 3).map((q) => answer(q, false)), 5).nextProgress;
  ok('exam sessions do not touch seen tracking', mp.seenQuestionIds.length === 0);
  const mm = buildQuestionSet(cfg({ mode: SessionMode.MISTAKES }), mp);
  ok('mistakes review still works after an exam', mm.length === 3);
  // random order per session
  const a = buildQuestionSet(cfg({ tier: DifficultyTier.VERY_EASY, questionCount: 10 }), createInitialProgress()).map((x) => x.id).join();
  let differs = false;
  for (let i = 0; i < 10 && !differs; i++) differs = buildQuestionSet(cfg({ tier: DifficultyTier.VERY_EASY, questionCount: 10 }), createInitialProgress()).map((x) => x.id).join() !== a;
  ok('question order is random per session', differs);
}
// lesson suggestion after 3 open mistakes in one topic
{
  let p = createInitialProgress();
  const geo = QUESTION_BANK.filter((q) => q.topic === MathTopic.GEOMETRY).slice(0, 4);
  const alg = QUESTION_BANK.filter((q) => q.topic === MathTopic.ALGEBRA).slice(0, 2);
  const miss = (qs: Question[]) => recordSessionOutcome(p, cfg(), qs, qs.map((q) => answer(q, false)), 20).nextProgress;
  p = miss([geo[0], geo[1], alg[0], alg[1]]);
  ok('2 open mistakes per topic: no suggestion', pickLessonPrompt(p, {}) === null);
  p = miss([geo[2]]);
  const counts = getOpenMistakesByTopic(p);
  ok('open mistakes are counted per topic', counts.geometry === 3 && counts.algebra === 2, JSON.stringify(counts));
  ok('3 open mistakes in a topic suggests that topic', pickLessonPrompt(p, {}) === MathTopic.GEOMETRY);
  ok('dismissed at 3 stays hidden at 3-5', pickLessonPrompt(p, { geometry: 3 }) === null);
  p = miss([geo[3]]);
  ok('4 open mistakes, dismissed at 3: still hidden', getOpenMistakesByTopic(p).geometry === 4 && pickLessonPrompt(p, { geometry: 3 }) === null);
  ok('dismissed at 0 or never: shown', pickLessonPrompt(p, {}) === MathTopic.GEOMETRY);
  const q0 = geo[0];
  for (let i = 0; i < MASTERY_REQUIRED_CORRECT; i++) p = recordSessionOutcome(p, cfg({ mode: SessionMode.MISTAKES }), [q0], [answer(q0, true)], 5).nextProgress;
  ok('a mastered mistake no longer counts', getOpenMistakesByTopic(p).geometry === 3);
}
console.log(failed ? `\n${failed} FAILED` : '\nAll engine tests passed');
process.exit(failed ? 1 : 0);
