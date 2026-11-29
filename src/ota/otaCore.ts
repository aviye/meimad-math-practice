/**
 * Over-the-air (OTA) web updates: pure logic, no Capacitor imports, so it can be
 * tested in plain Node.
 *
 * The update server is just static files on the public "ota" branch:
 *   version.json  { payload: "<json string>", signature: "<base64 ECDSA P-256 / SHA-256>" }
 *   bundle-N.zip  the built web app
 * The payload carries the bundle version, its SHA-256, and the minimum native
 * build the bundle works with. The signature is checked against a public key
 * pinned inside the app, so a tampered or forged update is never applied.
 */

export const OTA_BASE_URL =
  'https://raw.githubusercontent.com/aviye/meimad-math-practice/ota/';

/** ECDSA P-256 public key (SPKI, base64). The matching private key lives only in CI secrets. */
export const OTA_PUBLIC_KEY_B64 =
  'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEZ5jFkYqafDS3eXKBOer8IjjNEln2xn1W2GpOQEcaTVFrKsmeX7krxXk8EYanCFjc07+yqVGgnLK2onzzYrehrw==';

export interface OtaPayload {
  version: string; // "1.0.N"
  build: number; // N
  url: string;
  sha256: string; // hex
  minNativeBuild: number;
  createdAt: string;
}

export interface OtaSignedFile {
  payload: string;
  signature: string;
}

export type OtaResult =
  | { status: 'unsupported' }
  | { status: 'offline' }
  | { status: 'up-to-date' }
  | { status: 'invalid'; reason: string }
  | { status: 'needs-newer-app'; minNativeBuild: number }
  | { status: 'failed'; reason: string }
  | { status: 'ready'; version: string; bundleId: string };

export interface BundleInfoLite {
  id: string;
  version: string;
}

export interface OtaDeps {
  fetchText: (url: string) => Promise<string>;
  /** Native build number (Android versionCode) of the installed APK. */
  nativeBuild: number;
  /** Version of the web bundle currently running ("builtin" is resolved by the caller to the APK version). */
  currentVersion: string;
  /** Bundles already downloaded on the device. */
  listBundles: () => Promise<BundleInfoLite[]>;
  download: (opts: { url: string; version: string; checksum: string }) => Promise<BundleInfoLite>;
  /** Activate on next launch (does not interrupt the session). */
  next: (id: string) => Promise<void>;
  verify: (payload: string, signatureB64: string) => Promise<boolean>;
}

/** "1.0.17" -> 17. Returns NaN if it does not look like our version format. */
export function buildOf(version: string): number {
  const m = /^1\.0\.(\d+)$/.exec(version.trim());
  return m ? Number(m[1]) : NaN;
}

function b64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const bin = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function verifySignature(
  payload: string,
  signatureB64: string,
  publicKeyB64: string = OTA_PUBLIC_KEY_B64
): Promise<boolean> {
  try {
    const subtle = globalThis.crypto?.subtle;
    if (!subtle) return false;
    const key = await subtle.importKey(
      'spki',
      b64ToBytes(publicKeyB64),
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify']
    );
    return await subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      key,
      b64ToBytes(signatureB64),
      new TextEncoder().encode(payload) as BufferSource
    );
  } catch {
    return false;
  }
}

export function parsePayload(text: string): OtaPayload | null {
  try {
    const p = JSON.parse(text);
    if (
      typeof p?.version === 'string' &&
      Number.isFinite(p.build) &&
      typeof p.url === 'string' &&
      typeof p.sha256 === 'string' &&
      /^[0-9a-f]{64}$/.test(p.sha256) &&
      Number.isFinite(p.minNativeBuild) &&
      buildOf(p.version) === p.build
    ) {
      return p as OtaPayload;
    }
  } catch {
    /* fall through */
  }
  return null;
}

/**
 * Check for a newer bundle and download it in the background. Never throws:
 * any failure returns a status and leaves the running app untouched.
 */
export async function checkForUpdate(
  deps: OtaDeps,
  baseUrl: string = OTA_BASE_URL,
  feed: string = 'version.json',
): Promise<OtaResult> {
  let raw: string;
  try {
    raw = await deps.fetchText(baseUrl + feed);
  } catch {
    return { status: 'offline' };
  }

  let file: OtaSignedFile;
  try {
    file = JSON.parse(raw);
    if (typeof file.payload !== 'string' || typeof file.signature !== 'string') throw new Error('shape');
  } catch {
    return { status: 'invalid', reason: 'bad file' };
  }

  if (!(await deps.verify(file.payload, file.signature))) {
    return { status: 'invalid', reason: 'bad signature' };
  }
  const payload = parsePayload(file.payload);
  if (!payload) return { status: 'invalid', reason: 'bad payload' };

  // The bundle must come from our own update location.
  if (!payload.url.startsWith(baseUrl) || !/\.zip$/.test(payload.url)) {
    return { status: 'invalid', reason: 'bad url' };
  }

  if (deps.nativeBuild < payload.minNativeBuild) {
    return { status: 'needs-newer-app', minNativeBuild: payload.minNativeBuild };
  }

  const currentBuild = buildOf(deps.currentVersion);
  if (Number.isFinite(currentBuild) && payload.build <= currentBuild) {
    return { status: 'up-to-date' };
  }

  try {
    const existing = (await deps.listBundles()).find((b) => b.version === payload.version);
    const bundle =
      existing ??
      (await deps.download({ url: payload.url, version: payload.version, checksum: payload.sha256 }));
    await deps.next(bundle.id);
    return { status: 'ready', version: payload.version, bundleId: bundle.id };
  } catch (e) {
    return { status: 'failed', reason: e instanceof Error ? e.message.slice(0, 80) : 'error' };
  }
}

/**
 * Beta devices look at the beta feed first and then the stable feed, so they
 * always end up on the newest of the two (and fall back in line once stable
 * catches up). Stable devices never read the beta feed.
 */
export async function checkChannels(
  deps: OtaDeps,
  beta: boolean,
  baseUrl: string = OTA_BASE_URL,
): Promise<OtaResult> {
  if (beta) {
    const b = await checkForUpdate(deps, baseUrl, 'version-beta.json');
    if (b.status === 'ready') return b;
  }
  return checkForUpdate(deps, baseUrl, 'version.json');
}
