// Validates the question bank. Run with: npm run validate
import { QUESTION_BANK } from '../src/data/questions';
import { MEIMAD_FORMULA_SHEET, TIER_META, TOPIC_META } from '../src/data/topicsAndFormulas';
import { DifficultyTier, MathTopic } from '../src/types/math';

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

console.log(`Questions: ${QUESTION_BANK.length}`);
for (const tier of Object.values(DifficultyTier)) {
  console.log(`  ${tier}: ${QUESTION_BANK.filter((q) => q.tier === tier).length}`);
}
console.log(`  with diagram: ${QUESTION_BANK.filter((q) => q.diagram).length}`);
console.log(`  stored answer positions (A-D): ${answerPos.join(', ')} (options are shuffled per session)`);
if (answerPos.some((n) => n === 0)) warnings.push('some answer position never holds the key in the stored data');

for (const w of warnings) console.warn('WARN', w);
if (errors.length) {
  for (const e of errors) console.error('ERROR', e);
  console.error(`\nValidation FAILED: ${errors.length} error(s)`);
  process.exit(1);
}
console.log('Validation passed.');
