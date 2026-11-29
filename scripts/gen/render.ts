import { Question } from '../../src/types/math';

export function renderGeneratedFile(qs: Question[]): string {
  const body = JSON.stringify(qs, null, 2)
    .replace(/"tier": "([^"]+)"/g, (_m, v) => `"tier": ${JSON.stringify(v)}`);
  return `// GENERATED FILE. Do not edit by hand.
// Source: scripts/gen/*.ts. Regenerate with: npm run generate
// Every answer here was computed by a generator and re-checked by an independent calculation.
import { Question } from '../types/math';

export const GENERATED_QUESTIONS: Question[] = ${body} as Question[];
`;
}
