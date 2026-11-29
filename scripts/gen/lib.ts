// Helpers for the question generators. Everything here is deterministic (seeded) and exact
// (integer / fraction arithmetic), so the stored answers cannot drift from the computed ones.
import { DiagramSpec, DifficultyTier, MathTopic } from '../../src/types/math';

export type Rng = () => number;

export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const int = (r: Rng, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
export const pick = <T>(r: Rng, arr: readonly T[]): T => arr[Math.floor(r() * arr.length)];
export function pickN<T>(r: Rng, arr: readonly T[], n: number): T[] {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c.slice(0, n);
}

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const lcm = (a: number, b: number) => Math.abs(a * b) / gcd(a, b);

export class Fr {
  readonly n: number;
  readonly d: number;
  constructor(n: number, d: number = 1) {
    if (d === 0) throw new Error('zero denominator');
    const g = gcd(n, d) || 1;
    const s = d < 0 ? -1 : 1;
    this.n = (s * n) / g;
    this.d = (s * d) / g;
  }
  add(o: Fr) { return new Fr(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o: Fr) { return new Fr(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o: Fr) { return new Fr(this.n * o.n, this.d * o.d); }
  div(o: Fr) { return new Fr(this.n * o.d, this.d * o.n); }
  eq(o: Fr) { return this.n === o.n && this.d === o.d; }
  get value() { return this.n / this.d; }
  /** LaTeX, e.g. \frac{3}{4}, -\frac{1}{2}, 5 */
  tex(): string {
    if (this.d === 1) return String(this.n);
    return `${this.n < 0 ? '-' : ''}\\frac{${Math.abs(this.n)}}{${this.d}}`;
  }
}
export const fr = (n: number, d = 1) => new Fr(n, d);
/** Raw (unreduced) fraction in LaTeX. */
export const rawFrac = (n: number, d: number) => `\\frac{${n}}{${d}}`;

/** Number to text: no float noise, '.' as the decimal mark. */
export function num(x: number): string {
  const v = Math.round(x * 1e6) / 1e6;
  return String(v);
}
/** Inline math. */
export const M = (x: string | number) => `$${typeof x === 'number' ? num(x) : x}$`;

export function check(cond: boolean, msg: string): void {
  if (!cond) throw new Error('generator check failed: ' + msg);
}
export function same(a: number, b: number, msg: string): void {
  check(Math.abs(a - b) < 1e-9, `${msg} (${a} vs ${b})`);
}

export interface Item {
  tier: DifficultyTier;
  topic: MathTopic;
  prompt: string;
  /** Text of the right option. */
  correct: string;
  /** Plausible wrong options; the first 3 that are distinct and not equal to `correct` are used. */
  wrong: string[];
  steps: string[];
  hint?: string;
  diagram?: DiagramSpec;
}

export const T = DifficultyTier;
export const P = MathTopic;

/** Coefficient text for a term like 3x, -x, x. */
export function term(a: number, v = 'x'): string {
  if (a === 0) return '0';
  if (a === 1) return v;
  if (a === -1) return `-${v}`;
  return `${a}${v}`;
}
/** a*x + b as LaTeX text, e.g. 3x - 5. */
export function lin(a: number, b: number, v = 'x'): string {
  if (a === 0) return String(b);
  const t = term(a, v);
  if (b === 0) return t;
  return `${t} ${b > 0 ? '+' : '-'} ${Math.abs(b)}`;
}
/** Signed constant appended to an expression: ' + 3' or ' - 3'. */
export const sgn = (b: number) => (b >= 0 ? `+ ${b}` : `- ${-b}`);
/** Brute-force integer solutions in [-300, 300] of a predicate. */
export function intSolutions(pred: (x: number) => boolean): number[] {
  const out: number[] = [];
  for (let x = -300; x <= 300; x++) if (pred(x)) out.push(x);
  return out;
}
