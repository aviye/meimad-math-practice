// Headless tests for the OTA logic and the bundle builder. Run: npx tsx scripts/test-ota.ts
import { execFileSync } from 'node:child_process';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { OTA_BASE_URL, OTA_PUBLIC_KEY_B64, checkChannels, checkForUpdate, verifySignature, type OtaDeps } from '../src/ota/otaCore';

let failed = 0;
function ok(name: string, cond: boolean, extra = '') {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`);
  if (!cond) failed++;
}

const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const pubB64 = publicKey.export({ type: 'spki', format: 'der' }).toString('base64');
const SHA = 'a'.repeat(64);
function signed(over: Record<string, unknown> = {}, key = privateKey) {
  const p = {
    version: '1.0.30', build: 30, url: OTA_BASE_URL + 'bundle-30.zip', sha256: SHA,
    minNativeBuild: 20, createdAt: '2026-01-01T00:00:00Z', ...over,
  };
  const payload = JSON.stringify(p);
  const signature = sign('sha256', Buffer.from(payload), { key, dsaEncoding: 'ieee-p1363' }).toString('base64');
  return JSON.stringify({ payload, signature });
}
function mk(file: string | Error, over: Partial<OtaDeps> = {}) {
  const calls = { download: 0, next: 0, args: null as unknown };
  const deps: OtaDeps = {
    fetchText: async () => { if (file instanceof Error) throw file; return file; },
    nativeBuild: 25, currentVersion: '1.0.25',
    listBundles: async () => [],
    download: async (o) => { calls.download++; calls.args = o; return { id: 'b1', version: o.version }; },
    next: async () => { calls.next++; },
    verify: (p, s) => verifySignature(p, s, pubB64),
    ...over,
  };
  return { deps, calls };
}

// beta channel
{
  const stableFile = signed({ version: '1.0.30', build: 30, url: OTA_BASE_URL + 'bundle-30.zip' });
  const betaFile = signed({ version: '1.0.32', build: 32, url: OTA_BASE_URL + 'bundle-beta-32.zip' });
  const seen: string[] = [];
  const feeds = (beta?: string) => async (url: string) => {
    seen.push(url.slice(OTA_BASE_URL.length));
    if (url.endsWith('version-beta.json')) { if (beta) return beta; throw new Error('404'); }
    return stableFile;
  };
  let bt = mk('', { fetchText: feeds(betaFile) });
  let br = await checkChannels(bt.deps, true);
  ok('beta device takes the newer beta bundle', br.status === 'ready' && br.version === '1.0.32');
  seen.length = 0;
  bt = mk('', { fetchText: feeds(betaFile) });
  br = await checkChannels(bt.deps, false);
  ok('stable device never reads the beta feed', br.status === 'ready' && br.version === '1.0.30' && !seen.some((x) => x.includes('beta')));
  bt = mk('', { fetchText: feeds(betaFile), currentVersion: '1.0.33' });
  br = await checkChannels(bt.deps, true);
  ok('beta device on a newer build than both stays put', br.status === 'up-to-date' && bt.calls.download === 0);
  bt = mk('', { fetchText: feeds(undefined) });
  br = await checkChannels(bt.deps, true);
  ok('beta device falls back to stable when no beta bundle', br.status === 'ready' && br.version === '1.0.30');
  const evil = signed({ version: '1.0.40', build: 40, url: 'https://example.com/bundle-beta-40.zip' });
  bt = mk('', { fetchText: feeds(evil) });
  br = await checkChannels(bt.deps, true);
  ok('beta bundle from a foreign url is rejected', br.status === 'ready' && br.version === '1.0.30');
}
// 1 valid update
let t = mk(signed());
let r = await checkForUpdate(t.deps);
ok('valid update is downloaded and queued', r.status === 'ready' && t.calls.download === 1 && t.calls.next === 1);
ok('download gets the pinned sha256', (t.calls.args as { checksum: string }).checksum === SHA);
// 2 tampered payload
const tampered = JSON.parse(signed()); tampered.payload = tampered.payload.replace('1.0.30', '1.0.31').replace('"build":30', '"build":31');
t = mk(JSON.stringify(tampered)); r = await checkForUpdate(t.deps);
ok('tampered payload rejected, nothing downloaded', r.status === 'invalid' && t.calls.download === 0);
// 3 signed by another key
t = mk(signed({}, generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey)); r = await checkForUpdate(t.deps);
ok('wrong signing key rejected', r.status === 'invalid' && t.calls.download === 0);
// 4 pinned real key rejects test-key signature
ok('real pinned key rejects a foreign signature', !(await verifySignature(JSON.parse(signed()).payload, JSON.parse(signed()).signature, OTA_PUBLIC_KEY_B64)));
// 5 min native
t = mk(signed({ minNativeBuild: 40 })); r = await checkForUpdate(t.deps);
ok('bundle needing a newer APK is skipped', r.status === 'needs-newer-app' && t.calls.download === 0);
// 6 not newer
t = mk(signed({ version: '1.0.25', build: 25, url: OTA_BASE_URL + 'bundle-25.zip' })); r = await checkForUpdate(t.deps);
ok('same version is up-to-date', r.status === 'up-to-date' && t.calls.download === 0);
t = mk(signed({ version: '1.0.20', build: 20, url: OTA_BASE_URL + 'bundle-20.zip' })); r = await checkForUpdate(t.deps);
ok('older version is never installed', r.status === 'up-to-date' && t.calls.download === 0);
// 7 offline
t = mk(new Error('network')); r = await checkForUpdate(t.deps);
ok('offline returns quietly', r.status === 'offline' && t.calls.download === 0);
// 8 garbage
t = mk('not json'); r = await checkForUpdate(t.deps);
ok('garbage response ignored', r.status === 'invalid');
// 9 foreign url
t = mk(signed({ url: 'https://evil.example/bundle-30.zip' })); r = await checkForUpdate(t.deps);
ok('bundle url outside our location rejected', r.status === 'invalid' && t.calls.download === 0);
// 10 bad checksum -> plugin rejects download
t = mk(signed(), { download: async () => { throw new Error('checksum_fail'); } }); r = await checkForUpdate(t.deps);
ok('checksum failure: not applied, no throw', r.status === 'failed' && t.calls.next === 0);
// 11 already downloaded bundle is reused
t = mk(signed(), { listBundles: async () => [{ id: 'old', version: '1.0.30' }] }); r = await checkForUpdate(t.deps);
ok('already-downloaded bundle reused', r.status === 'ready' && t.calls.download === 0 && t.calls.next === 1);
// 12 sha/version mismatch in payload
t = mk(signed({ version: '1.0.30', build: 29 })); r = await checkForUpdate(t.deps);
ok('inconsistent version/build rejected', r.status === 'invalid');
// 13 bad sha format
t = mk(signed({ sha256: 'xyz' })); r = await checkForUpdate(t.deps);
ok('malformed sha256 rejected', r.status === 'invalid');

// 14 real bundle builder end to end
if (existsSync('dist/index.html')) {
  const dir = mkdtempSync(join(tmpdir(), 'ota-'));
  const pem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
  execFileSync('node', ['scripts/build-ota.mjs', dir, '30', '20'], { env: { ...process.env, OTA_SIGNING_KEY: pem, OTA_SKIP_PIN_CHECK: '1' }, stdio: 'pipe' });
  const vf = JSON.parse(readFileSync(join(dir, 'version.json'), 'utf8'));
  const pl = JSON.parse(vf.payload);
  const zipSha = createHash('sha256').update(readFileSync(join(dir, 'bundle-30.zip'))).digest('hex');
  ok('builder: signature verifies', await verifySignature(vf.payload, vf.signature, pubB64));
  ok('builder: sha256 matches the zip', pl.sha256 === zipSha);
  const listing = execFileSync('unzip', ['-l', join(dir, 'bundle-30.zip')]).toString();
  ok('builder: zip has index.html at root', /\sindex\.html\n/.test(listing));
  t = mk(JSON.stringify(vf)); r = await checkForUpdate(t.deps);
  ok('builder output accepted by the app logic', r.status === 'ready');
  // flip one byte of zip -> sha mismatch detectable
  const z = readFileSync(join(dir, 'bundle-30.zip')); z[10] ^= 1;
  ok('corrupted zip no longer matches pinned sha256', createHash('sha256').update(z).digest('hex') !== pl.sha256);
}
console.log(failed ? `\n${failed} FAILED` : '\nAll OTA tests passed');
process.exit(failed ? 1 : 0);
