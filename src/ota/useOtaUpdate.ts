import { useCallback, useEffect, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import { CapacitorUpdater } from "@capgo/capacitor-updater";
import { checkChannels, verifySignature } from "./otaCore";

/**
 * Called once the app has rendered. Tells the updater this bundle works; if it
 * is never called (bad bundle crashed on start), the plugin rolls back to the
 * last good bundle on its own.
 */
export function useNotifyAppReady() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    CapacitorUpdater.notifyAppReady().catch(() => {});
  }, []);
}

export interface OtaVersionInfo {
  /** Installed APK versionName, e.g. "1.0.17". */
  nativeVersion: string;
  /** Installed APK versionCode. */
  nativeBuild: number;
  /** Web bundle currently running. Equals nativeVersion when no update was applied yet. */
  bundleVersion: string;
}

export type OtaCheckState =
  | { kind: "idle" }
  | { kind: "checking" }
  | { kind: "up-to-date" }
  | { kind: "ready"; version: string }
  | { kind: "offline" }
  | { kind: "needs-newer-app" }
  | { kind: "error" };

/**
 * Checks for an update once per app open (downloads in the background) and
 * lets the user run the same check by hand from the version popup.
 */
export function useOtaUpdate(enabled: boolean, beta: boolean) {
  const betaRef = useRef(beta);
  betaRef.current = beta;
  const [readyBundleId, setReadyBundleId] = useState<string | null>(null);
  const [info, setInfo] = useState<OtaVersionInfo | null>(null);
  const [state, setState] = useState<OtaCheckState>({ kind: "idle" });
  const started = useRef(false);
  const running = useRef(false);

  const runCheck = useCallback(async () => {
    if (!Capacitor.isNativePlatform() || running.current) return;
    running.current = true;
    setState({ kind: "checking" });
    try {
      const appInfo = await CapApp.getInfo();
      const nativeBuild = Number(appInfo.build);
      const current = await CapacitorUpdater.current();
      const currentVersion =
        current.bundle.version === "builtin"
          ? appInfo.version
          : current.bundle.version;
      setInfo({
        nativeVersion: appInfo.version,
        nativeBuild,
        bundleVersion: currentVersion,
      });
      const ctrl = new AbortController();
      const timer = window.setTimeout(() => ctrl.abort(), 10000);
      const result = await checkChannels(
        {
          fetchText: async (url) => {
            const res = await fetch(url, {
              cache: "no-store",
              signal: ctrl.signal,
            });
            if (!res.ok) throw new Error("http " + res.status);
            return res.text();
          },
          nativeBuild,
          currentVersion,
          listBundles: async () => (await CapacitorUpdater.list()).bundles,
          download: (o) => CapacitorUpdater.download(o),
          next: async (id) => {
            await CapacitorUpdater.next({ id });
          },
          verify: verifySignature,
        },
        betaRef.current
      );
      window.clearTimeout(timer);
      if (result.status === "ready") {
        setReadyBundleId(result.bundleId);
        setState({ kind: "ready", version: result.version });
      } else if (result.status === "up-to-date")
        setState({ kind: "up-to-date" });
      else if (result.status === "offline") setState({ kind: "offline" });
      else if (result.status === "needs-newer-app")
        setState({ kind: "needs-newer-app" });
      else setState({ kind: "error" });
    } catch {
      /* never block the app because of an update problem */
      setState({ kind: "error" });
    } finally {
      running.current = false;
    }
  }, []);

  const prevBeta = useRef(beta);
  useEffect(() => {
    if (prevBeta.current === beta) return;
    prevBeta.current = beta;
    if (started.current) void runCheck();
  }, [beta, runCheck]);

  useEffect(() => {
    if (!enabled || started.current || !Capacitor.isNativePlatform()) return;
    started.current = true;
    void runCheck();
  }, [enabled, runCheck]);

  const applyNow = useCallback(async () => {
    if (!readyBundleId) return;
    try {
      await CapacitorUpdater.set({ id: readyBundleId });
    } catch {
      setReadyBundleId(null);
      setState({ kind: "error" });
    }
  }, [readyBundleId]);

  return {
    updateReady: readyBundleId !== null,
    applyNow,
    dismiss: () => setReadyBundleId(null),
    info,
    state,
    checkNow: runCheck,
  };
}
