// Builds the OTA files from dist/: bundle zip + signed version.json.
// Usage: node scripts/build-ota.mjs <outDir> <buildNumber> <minNativeBuild>
// Env: OTA_SIGNING_KEY (PKCS8 PEM, ECDSA P-256 private key)
import { createHash, createPrivateKey, createPublicKey, sign, verify } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const [outDir, buildStr, minStr] = process.argv.slice(2);
const build = Number(buildStr);
const minNativeBuild = Number(minStr);
if (!outDir || !Number.isInteger(build) || !Number.isInteger(minNativeBuild)) {
  console.error('usage: build-ota.mjs <outDir> <build> <minNativeBuild>');
  process.exit(1);
}
const pem = process.env.OTA_SIGNING_KEY;
if (!pem) {
  console.error('OTA_SIGNING_KEY is not set');
  process.exit(1);
}
if (!existsSync('dist/index.html')) {
  console.error('dist/index.html missing, run the web build first');
  process.exit(1);
}
const BASE = 'https://raw.githubusercontent.com/aviye/meimad-math-practice/ota/';
mkdirSync(outDir, { recursive: true });
const beta = process.env.OTA_CHANNEL === 'beta';
const bundleName = beta ? `bundle-beta-${build}.zip` : `bundle-${build}.zip`;
const zipPath = resolve(outDir, bundleName);
execFileSync('zip', ['-qr', '-X', zipPath, '.'], { cwd: 'dist' });
const sha256 = createHash('sha256').update(readFileSync(zipPath)).digest('hex');
const payload = JSON.stringify({
  version: `1.0.${build}`,
  build,
  url: `${BASE}${bundleName}`,
  sha256,
  minNativeBuild,
  createdAt: new Date().toISOString(),
});
const signature = sign('sha256', Buffer.from(payload), {
  key: createPrivateKey(pem),
  dsaEncoding: 'ieee-p1363',
}).toString('base64');
// Self-check: the signature must verify with the public key pinned in the app source.
const pinned = /OTA_PUBLIC_KEY_B64 =\s*'([^']+)'/.exec(readFileSync('src/ota/otaCore.ts', 'utf8'))?.[1];
const pubKey = createPublicKey({ key: Buffer.from(pinned ?? '', 'base64'), format: 'der', type: 'spki' });
if (process.env.OTA_SKIP_PIN_CHECK !== '1' && !verify('sha256', Buffer.from(payload), { key: pubKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(signature, 'base64'))) {
  console.error('Signature does not match the public key pinned in src/ota/otaCore.ts');
  process.exit(1);
}
writeFileSync(resolve(outDir, beta ? 'version-beta.json' : 'version.json'), JSON.stringify({ payload, signature }));
console.log(`OTA bundle 1.0.${build} sha256=${sha256} minNativeBuild=${minNativeBuild}`);
