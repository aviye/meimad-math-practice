import { DifficultyTier, MathTopic, Question } from '../../src/types/math';
import { arithmetic } from './arithmetic';
import { algebra } from './algebra';
import { wordProblems } from './word';
import { geometry } from './geometry';
import { dataSequences } from './data';
import { Item, check, num } from './lib';

const TIER_CODE: Record<DifficultyTier, string> = {
  [DifficultyTier.VERY_EASY]: 've',
  [DifficultyTier.EASY]: 'ea',
  [DifficultyTier.MEIMAD]: 'me',
};
const TOPIC_CODE: Record<MathTopic, string> = {
  [MathTopic.ARITHMETIC]: 'arith',
  [MathTopic.ALGEBRA]: 'alg',
  [MathTopic.WORD_PROBLEMS]: 'word',
  [MathTopic.GEOMETRY]: 'geo',
  [MathTopic.DATA_SEQUENCES]: 'data',
};

/** Stored position of the correct option, chosen to even out the whole bank (see KEY_POSITIONS). */
function positions(n: number, existing: [number, number, number, number]): number[] {
  const total = n + existing.reduce((a, b) => a + b, 0);
  const target = total / 4;
  const need = existing.map((e) => Math.max(0, Math.round(target - e)));
  // fix rounding so need sums to n
  let diff = n - need.reduce((a, b) => a + b, 0);
  for (let i = 0; diff !== 0; i = (i + 1) % 4) {
    if (diff > 0) { need[i]++; diff--; } else if (need[i] > 0) { need[i]--; diff++; }
  }
  const seq: number[] = [];
  const left = [...need];
  // deterministic interleave so keys don't come in blocks
  for (let i = 0; seq.length < n; i = (i + 1) % 4) {
    if (left[i] > 0) { seq.push(i); left[i]--; }
  }
  return seq;
}

export function toQuestions(items: Item[], existingKeys: [number, number, number, number]): Question[] {
  const pos = positions(items.length, existingKeys);
  const counters: Record<string, number> = {};
  const prompts = new Set<string>();
  return items.map((it, idx) => {
    check(!prompts.has(it.prompt), `duplicate prompt: ${it.prompt}`);
    prompts.add(it.prompt);
    const wrong: string[] = [];
    const ugly = (w: string) =>
      /\d\.\d{5,}/.test(w) ||
      (/^\$-/.test(w) && !/^\$-/.test(it.correct)) ||
      (/^\$\d{3,}\\%\$$/.test(w) && !/^\$\d{3,}\\%\$$/.test(it.correct));
    // first prefer tidy distractors, then fill up with the rest
    for (const pass of [0, 1]) {
      for (const w of it.wrong) {
        if (pass === 0 && ugly(w)) continue;
        if (pass === 1 && /\d\.\d{5,}/.test(w)) continue;
        if (w !== it.correct && !wrong.includes(w)) wrong.push(w);
        if (wrong.length === 3) break;
      }
      if (wrong.length === 3) break;
    }
    if (wrong.length < 3) {
      // pad with numeric neighbours of a plain numeric answer such as "$12$" or "$12$ ש"ח"
      const m = /^\$(-?\d+(?:\.\d+)?)\$(.*)$/.exec(it.correct);
      if (m) {
        const v = Number(m[1]);
        for (const c of [v + 1, v - 1, v + 2, v - 2, v * 2, v + 10, v - 10, v + 5]) {
          const w = `$${num(c)}$${m[2]}`;
          if (c < 0 && v >= 0) continue;
          if (w !== it.correct && !wrong.includes(w)) wrong.push(w);
          if (wrong.length === 3) break;
        }
      }
    }
    check(wrong.length === 3, `not enough distinct wrong options for: ${it.prompt}`);
    const key = pos[idx];
    const options = [...wrong];
    options.splice(key, 0, it.correct);
    const code = `g_${TIER_CODE[it.tier]}_${TOPIC_CODE[it.topic]}`;
    counters[code] = (counters[code] ?? 0) + 1;
    const q: Question = {
      id: `${code}_${counters[code]}`,
      tier: it.tier,
      topic: it.topic,
      prompt: it.prompt,
      options: options as Question['options'],
      correctIndex: key as Question['correctIndex'],
      explanationSteps: it.steps,
    };
    if (it.hint) q.formulaHint = it.hint;
    if (it.diagram) q.diagram = it.diagram;
    return q;
  });
}

export function allItems(): Item[] {
  return [...arithmetic(), ...algebra(), ...wordProblems(), ...geometry(), ...dataSequences()];
}

/** Static answer-key positions of the hand-written questions (A,B,C,D). */
export const HAND_WRITTEN_KEYS: [number, number, number, number] = [19, 33, 8, 0];

export function generateAll(): Question[] {
  return toQuestions(allItems(), HAND_WRITTEN_KEYS);
}
