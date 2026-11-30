// Validates the question bank. Run with: npm run validate
import { QUESTION_BANK, HAND_WRITTEN_QUESTIONS } from '../src/data/questions';
import { GENERATED_QUESTIONS } from '../src/data/questionsGenerated';
import { generateAll, HAND_WRITTEN_KEYS } from './gen/index';
import { MEIMAD_FORMULA_SHEET, TIER_META, TOPIC_META } from '../src/data/topicsAndFormulas';
import { DifficultyTier, MathTopic } from '../src/types/math';
import { LESSONS } from '../src/data/lessons';

const errors: string[] = [];
const warnings: string[] = [];
const err = (m: string) => errors.push(m);

const DIAGRAM_TYPES = ['right_triangle', 'isosceles_triangle', 'rectangle', 'circle', 'trapezoid', 'bar_chart', 'data_table'];
const ids = new Set<string>();
const perTierTopic: Record<string, number> = {};
const answerPos = [0, 0, 0, 0];

const balancedDollars = (t: string) => (t.match(/\$/g) ?? []).length % 2 === 0;

for (const q of QUESTION_BANK) {
  const w = `question ${q.id}`;
  if (!q.id?.trim()) err(`${w}: empty id`);
  if (ids.has(q.id)) err(`${w}: duplicate id`);
  ids.add(q.id);
  if (!Object.values(DifficultyTier).includes(q.tier)) err(`${w}: unknown tier ${q.tier}`);
  if (!Object.values(MathTopic).includes(q.topic)) err(`${w}: unknown topic ${q.topic}`);
  perTierTopic[`${q.tier}/${q.topic}`] = (perTierTopic[`${q.tier}/${q.topic}`] ?? 0) + 1;
  if (!q.prompt?.trim()) err(`${w}: empty prompt`);
  if (!Array.isArray(q.options) || q.options.length !== 4) err(`${w}: needs exactly 4 options`);
  else {
    if (q.options.some((o) => !o.trim())) err(`${w}: empty option`);
    if (new Set(q.options.map((o) => o.replace(/\s+/g, ''))).size !== 4) err(`${w}: duplicate options`);
    if (!balancedDollars(q.options.join(''))) err(`${w}: unbalanced $ in options`);
  }
  if (![0, 1, 2, 3].includes(q.correctIndex)) err(`${w}: correctIndex out of range`);
  else answerPos[q.correctIndex]++;
  if (!Array.isArray(q.explanationSteps) || q.explanationSteps.length === 0) err(`${w}: no explanationSteps`);
  for (const s of q.explanationSteps ?? []) {
    if (!s.trim()) err(`${w}: empty explanation step`);
    if (!balancedDollars(s)) err(`${w}: unbalanced $ in explanation`);
  }
  if (!balancedDollars(q.prompt ?? '')) err(`${w}: unbalanced $ in prompt`);
  if (q.formulaHint !== undefined && !balancedDollars(q.formulaHint)) err(`${w}: unbalanced $ in formulaHint`);
  if (q.diagram) {
    if (!DIAGRAM_TYPES.includes(q.diagram.type)) err(`${w}: unknown diagram type`);
    if (q.diagram.type === 'bar_chart' && !q.diagram.bars.length) err(`${w}: bar_chart without bars`);
    const d = q.diagram;
    if (d.type === 'data_table' && d.rows.some((r) => r.length !== d.headers.length))
      err(`${w}: data_table row length differs from headers`);
  }
}

for (const tier of Object.values(DifficultyTier)) {
  if (!TIER_META[tier]) err(`tier ${tier}: missing TIER_META`);
  for (const topic of Object.values(MathTopic)) {
    if (!TOPIC_META[topic]) err(`topic ${topic}: missing TOPIC_META`);
    const n = perTierTopic[`${tier}/${topic}`] ?? 0;
    if (n === 0) err(`no questions for ${tier}/${topic}`);
    else if (n < 4) warnings.push(`${tier}/${topic} has only ${n} questions`);
  }
}
for (const cat of MEIMAD_FORMULA_SHEET) {
  if (!cat.title.trim() || cat.items.length === 0) err(`formula category "${cat.title}" is empty`);
  for (const it of cat.items) if (!balancedDollars(it.formula)) err(`formula "${it.name}": unbalanced $`);
}

// ---- generated questions -------------------------------------------------------------------
// Re-running the generators executes their independent answer checks (brute force or exact
// fraction arithmetic). The committed file must match the fresh output exactly, so a hand edit
// of questionsGenerated.ts, or a changed generator without `npm run generate`, fails here.
try {
  const fresh = generateAll();
  if (JSON.stringify(fresh) !== JSON.stringify(GENERATED_QUESTIONS))
    err('src/data/questionsGenerated.ts is stale or edited by hand: run npm run generate');
} catch (e) {
  err(`generators failed their own checks: ${(e as Error).message}`);
}

const handKeys = [0, 0, 0, 0];
for (const q of HAND_WRITTEN_QUESTIONS) handKeys[q.correctIndex]++;
if (handKeys.join() !== HAND_WRITTEN_KEYS.join())
  err(`HAND_WRITTEN_KEYS in scripts/gen/index.ts (${HAND_WRITTEN_KEYS.join()}) differs from the real distribution (${handKeys.join()})`);

const prompts = new Set<string>();
for (const q of QUESTION_BANK) {
  const key = q.prompt.replace(/\s+/g, ' ').trim();
  if (prompts.has(key)) err(`question ${q.id}: duplicate prompt`);
  prompts.add(key);
}
for (const q of GENERATED_QUESTIONS) {
  // The marked option must show up in the worked solution (guards against a key that drifted from the steps).
  const core = q.options[q.correctIndex].replace(/\$/g, '').replace(/\s*(ש"ח|ס"מ|סמ"ר|סמ"ק|ק"מ|קמ"ש|מטרים|מטר|שעות|שניות|שנים|ק"ג)\s*$/u, '').replace(/^[a-z] = /, '').trim();
  const lastTwo = q.explanationSteps.slice(-2).join(' ').replace(/\$/g, '').replace(/\s+/g, ' ');
  const noSpace = (t: string) => t.replace(/\s+/g, '');
  if (!noSpace(lastTwo).includes(noSpace(core))) err(`question ${q.id}: marked answer "${core}" does not appear in the final steps`);
}
const MIN_PER_CELL = 20;
if (QUESTION_BANK.length < 300) err(`bank has ${QUESTION_BANK.length} questions, expected at least 300`);
for (const tier of Object.values(DifficultyTier))
  for (const topic of Object.values(MathTopic)) {
    const n = perTierTopic[`${tier}/${topic}`] ?? 0;
    if (n < MIN_PER_CELL) err(`${tier}/${topic} has ${n} questions, need at least ${MIN_PER_CELL}`);
  }
for (let i = 0; i < 4; i++) {
  const share = answerPos[i] / QUESTION_BANK.length;
  if (share < 0.2 || share > 0.3) err(`stored answer position ${'ABCD'[i]} holds ${(share * 100).toFixed(1)}% of keys (allowed 20-30%)`);
}

// ---- help lessons ---------------------------------------------------------------------------
for (const topic of Object.values(MathTopic)) {
  const n = LESSONS.filter((l) => l.topic === topic).length;
  if (n !== 1) err(`topic ${topic}: expected exactly one lesson, found ${n}`);
}
for (const l of LESSONS) {
  const w = `lesson ${l.topic}`;
  const texts: string[] = [l.title, l.intro];
  if (!l.title.trim() || !l.intro.trim()) err(`${w}: empty title or intro`);
  if (l.sections.length < 3) err(`${w}: needs at least 3 sub-topic sections`);
  let exampleCount = 0;
  const levels = new Set<string>();
  for (const sec of l.sections) {
    const sw = `${w} / ${sec.title}`;
    if (!sec.title.trim() || sec.explain.length === 0 || sec.explain.some((x) => !x.trim())) err(`${sw}: empty title or explanation`);
    if (sec.examples.length < 3) err(`${sw}: needs at least 3 worked examples`);
    texts.push(sec.title, ...sec.explain);
    if (sec.table) {
      if (sec.table.rows.some((r) => r.length !== sec.table!.headers.length)) err(`${sw}: table row length differs from headers`);
      texts.push(...sec.table.headers, ...sec.table.rows.flat());
    }
    for (const ex of sec.examples) {
      exampleCount++;
      levels.add(ex.level);
      if (!['easy', 'medium', 'exam'].includes(ex.level)) err(`${sw}: unknown example level ${ex.level}`);
      if (!ex.problem.trim()) err(`${sw}: empty example problem`);
      if (ex.steps.length < 1 || ex.steps.some((x) => !x.trim())) err(`${sw}: example needs non-empty steps`);
      texts.push(ex.problem, ex.takeaway ?? '', ...ex.steps);
    }
    const order = { easy: 0, medium: 1, exam: 2 } as Record<string, number>;
    for (let i = 1; i < sec.examples.length; i++)
      if (order[sec.examples[i].level] < order[sec.examples[i - 1].level]) err(`${sw}: examples must go from easy to exam level`);
  }
  if (exampleCount < 9) err(`${w}: only ${exampleCount} worked examples, need at least 9`);
  for (const lv of ['easy', 'medium', 'exam']) if (!levels.has(lv)) err(`${w}: no ${lv} example`);
  if (l.mistakes.length < 4) err(`${w}: needs at least 4 common mistakes`);
  for (const m of l.mistakes) {
    if (!m.wrong.trim() || !m.right.trim()) err(`${w}: empty common mistake`);
    texts.push(m.wrong, m.right);
  }
  if (l.tryIt.length < 4 || l.tryIt.length > 5) err(`${w}: needs 4-5 try-it questions, has ${l.tryIt.length}`);
  for (const [i, q] of l.tryIt.entries()) {
    const qw = `${w} tryIt #${i + 1}`;
    if (q.options.length !== 4 || q.options.some((o) => !o.trim())) err(`${qw}: needs 4 non-empty options`);
    if (new Set(q.options.map((o) => o.replace(/\s+/g, ''))).size !== 4) err(`${qw}: duplicate options`);
    if (![0, 1, 2, 3].includes(q.correctIndex)) err(`${qw}: correctIndex out of range`);
    if (!q.explanation.trim()) err(`${qw}: empty explanation`);
    texts.push(q.prompt, q.explanation, ...q.options);
  }
  for (const t of texts) if (!balancedDollars(t)) err(`${w}: unbalanced $ in "${t.slice(0, 40)}"`);
}

// Lesson examples and try-it questions must not repeat a question of the practice/exam bank.
// A lesson question counts as a repeat when its prompt text is the same, or when it uses the same
// numbers: an identical sorted list of at least 2 numbers, or at least 3 numbers that all occur in a bank prompt.
// To avoid false alarms on small coefficients (2, 3, 5), shared numbers only count when at least one of them has
// two or more digits (so a lesson question must not reuse a bank question's real data).
{
  const textKey = (t: string) => t.replace(/\$/g, '').replace(/[־\-]/g, '').replace(/\s+/g, ' ').trim();
  const numList = (t: string) => (t.replace(/\$/g, '').match(/\d+(?:\.\d+)?/g) ?? [] as string[]).sort();
  const lessonItems: Array<{ where: string; text: string }> = [];
  for (const l of LESSONS) {
    for (const sec of l.sections)
      sec.examples.forEach((ex, i) => lessonItems.push({ where: `lesson ${l.topic} / ${sec.title} / example ${i + 1}`, text: ex.problem }));
    l.tryIt.forEach((q, i) => lessonItems.push({ where: `lesson ${l.topic} / tryIt #${i + 1}`, text: q.prompt }));
  }
  for (const item of lessonItems) {
    const mine = numList(item.text);
    for (const q of QUESTION_BANK) {
      const theirs = numList(q.prompt);
      const sameText = textKey(item.text) === textKey(q.prompt);
      const sameNumbers = mine.length >= 2 && mine.join() === theirs.join();
      const subset = mine.length >= 3 && mine.every((n) => theirs.includes(n));
      const strong = mine.some((n) => n.length >= 2);
      if (sameText || ((sameNumbers || subset) && strong))
        err(`${item.where} repeats bank question ${q.id} (same ${sameText ? 'text' : 'numbers'}): change the numbers or the wording`);
    }
  }
}

console.log(`Lessons: ${LESSONS.length}`);
console.log(`Questions: ${QUESTION_BANK.length}`);
for (const tier of Object.values(DifficultyTier)) {
  console.log(`  ${tier}: ${QUESTION_BANK.filter((q) => q.tier === tier).length}`);
}
console.log(`  with diagram: ${QUESTION_BANK.filter((q) => q.diagram).length}`);
console.log(`  stored answer positions (A-D): ${answerPos.join(', ')} (options are shuffled per session)`);

for (const w of warnings) console.warn('WARN', w);
if (errors.length) {
  for (const e of errors) console.error('ERROR', e);
  console.error(`\nValidation FAILED: ${errors.length} error(s)`);
  process.exit(1);
}
console.log('Validation passed.');
