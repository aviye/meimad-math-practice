#!/usr/bin/env bash
# Publishes a signed OTA bundle to the public "ota" branch.
# Usage: scripts/publish-ota.sh stable|beta   (run after `npm run build`)
# Env: RUN_NUMBER OTA_SIGNING_KEY GH_TOKEN REPO
# The branch keeps both channels: stable (version.json) and beta (version-beta.json).
set -euo pipefail
CH="${1:?channel}"
case "$CH" in stable|beta) ;; *) echo "channel must be stable or beta"; exit 1;; esac
if [ -z "${OTA_SIGNING_KEY:-}" ]; then echo "OTA_SIGNING_KEY not set, skipping OTA publish."; exit 0; fi

NATIVE_HASH=$(node -e '
  const fs = require("fs"), c = require("crypto");
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  const deps = Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })
    .filter(([k]) => /capacitor|capgo/i.test(k)).sort().join(",");
  const cfg = fs.readFileSync("capacitor.config.ts", "utf8");
  process.stdout.write(c.createHash("sha256").update(deps + "|" + cfg).digest("hex"));
')
URL="https://x-access-token:${GH_TOKEN}@github.com/${REPO}.git"
rm -rf /tmp/ota-prev /tmp/ota-new /tmp/ota-pub
mkdir -p /tmp/ota-pub
if git clone -q --depth 1 -b ota "$URL" /tmp/ota-prev 2>/dev/null; then
  rm -rf /tmp/ota-prev/.git
  cp -r /tmp/ota-prev/. /tmp/ota-pub/
fi
PREV_HASH=""; PREV_MIN=0
if [ -f /tmp/ota-pub/native-state.json ]; then
  PREV_HASH=$(node -p 'require("/tmp/ota-pub/native-state.json").hash')
  PREV_MIN=$(node -p 'require("/tmp/ota-pub/native-state.json").minNativeBuild')
fi
if [ "$NATIVE_HASH" != "$PREV_HASH" ]; then
  if [ "$CH" = "beta" ]; then
    echo "This change touches native parts (capacitor config or plugins). It cannot go out as a live update. Ship it as an APK from main."
    exit 1
  fi
  MIN_NATIVE=$RUN_NUMBER
else
  MIN_NATIVE=$PREV_MIN
fi
echo "channel=$CH minNativeBuild=$MIN_NATIVE"
OTA_CHANNEL="$CH" node scripts/build-ota.mjs /tmp/ota-new "$RUN_NUMBER" "$MIN_NATIVE"
if [ "$CH" = "beta" ]; then
  rm -f /tmp/ota-pub/bundle-beta-*.zip /tmp/ota-pub/version-beta.json
else
  find /tmp/ota-pub -maxdepth 1 -name 'bundle-[0-9]*.zip' -delete
  rm -f /tmp/ota-pub/version.json
  printf '{"hash":"%s","minNativeBuild":%s}\n' "$NATIVE_HASH" "$MIN_NATIVE" > /tmp/ota-pub/native-state.json
fi
cp /tmp/ota-new/* /tmp/ota-pub/
cd /tmp/ota-pub
git init -q -b ota
git config user.name "github-actions"
git config user.email "actions@users.noreply.github.com"
git add -A
git commit -q -m "OTA $CH 1.0.$RUN_NUMBER"
git push -q --force "$URL" ota
echo "published $CH 1.0.$RUN_NUMBER"
