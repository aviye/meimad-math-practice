// Regenerates src/data/questionsGenerated.ts from the parametrised generators in scripts/gen.
// Run with: npm run generate. The output is static and deterministic; `npm run validate` fails if it is stale.
import { writeFileSync } from 'node:fs';
import { generateAll } from './gen/index';
import { renderGeneratedFile } from './gen/render';

const qs = generateAll();
writeFileSync(new URL('../src/data/questionsGenerated.ts', import.meta.url), renderGeneratedFile(qs));
console.log(`Wrote ${qs.length} generated questions.`);
