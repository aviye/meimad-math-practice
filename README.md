<div dir="rtl">

# מימ"ד מתמטיקה

אפליקציה לאנדרואיד (ולדפדפן) לתרגול מתמטיקה לקראת מבחן מימ"ד, בעברית ובכיוון ימין לשמאל.

## התקנה

1. פתח במכשיר האנדרואיד את [דף ההורדה](https://github.com/aviye/meimad-math-practice/releases/tag/latest).
2. הורד את הקובץ `meimad-math.apk`.
3. פתח אותו ואשר התקנה. אם המכשיר מבקש, אשר "התקנה ממקורות לא ידועים" לדפדפן שבו הורדת.

האפליקציה מבקשת רק גישה לאינטרנט (לעדכונים). כל ההתקדמות נשמרת במכשיר.

## עדכונים

מתקינים פעם אחת. אחר כך בכל פתיחה האפליקציה בודקת אם יש גרסה חדשה, מורידה אותה ברקע ומציעה "לחץ לרענון".
כל עדכון נחתם ונבדק (חתימה ו-SHA-256) לפני ההתקנה. שינוי שדורש קוד אנדרואיד חדש מגיע כקובץ APK חדש.
בהגדרות, "גרסה ועדכונים", אפשר לבדוק עדכון ידנית ולהפעיל עדכוני בטא.

## מה יש באפליקציה

- **תרגול** לפי רמה (קל מאוד, קל, רמת מבחן מימ"ד) ונושא, עם הסבר צעד אחר צעד אחרי כל תשובה, וטיימר אופציונלי.
- **סימולציית מבחן** עם שעון, בלי משוב עד ההגשה, וסיכום עם פתרונות.
- **טעויות**: שאלה שטעית בה חוזרת עד שעונים נכון פעמיים ברצף.
- **התקדמות**: דיוק לפי רמה ונושא, רצף ימים, יעד יומי, פעילות שבועית, ותמונת סיכום לשיתוף.
- **דף נוסחאות**, תרשימים, מצב כהה, הקראה אופציונלית, הדרכה למשתמש חדש ומסך "מה חדש".
- סדר התשובות מעורבב בכל תרגול.

</div>

---

## Developing

Stack: React 19, Vite, TypeScript, Tailwind 4, KaTeX, Capacitor (Android), self-hosted OTA updates.

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint       # tsc --noEmit
npm run validate   # question bank checks (ids, 4 options, answer key, $ balance, diagrams, generator re-check, coverage, key balance)
npm run generate   # rebuild src/data/questionsGenerated.ts from scripts/gen
npm test           # practice engine tests (shuffle, mistakes mastery, streaks)
npm run test:ota   # OTA signature/checksum logic and bundle builder (run after npm run build)
```

### Question bank
`src/data/questions.ts`. Each question: tier, topic, prompt (Hebrew with `$...$` LaTeX), 4 options, `correctIndex`,
`explanationSteps`, optional `formulaHint` and `diagram`. Options are shuffled per session, so the stored order does not matter.
Run `npm run validate` after editing.

The bank has 60 hand-written questions (`src/data/questions.ts`) and 240 generated ones
(`src/data/questionsGenerated.ts`, do not edit by hand). The generators live in `scripts/gen/`
(one file per topic). Each item computes its answer, then re-checks it independently (brute force over
integers, or exact fraction arithmetic). To add questions: add a call in the topic file, run
`npm run generate`, then `npm run validate`. Validate fails if the generated file is stale, if a tier/topic
cell has fewer than 20 questions, or if one answer position holds more than 30% of the stored keys.

### Releases and channels
- `main`: CI builds a signed APK (`meimad-math.apk`) as release `v1.0.N` and `latest`, and publishes the stable OTA bundle.
- `beta`: a push publishes a beta OTA bundle only. Devices with "עדכוני בטא" switched on receive it. No APK, stable is untouched.
- OTA files live on the public `ota` branch (`version.json`, `version-beta.json`, `bundle-*.zip`). The app verifies an ECDSA P-256
  signature against a public key pinned in `src/ota/otaCore.ts`, then the bundle SHA-256. Changes to Capacitor plugins/config cannot go
  out as a live update; the pipeline raises `minNativeBuild` and they ship as an APK from `main`.
- Required repository secrets: `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`, `OTA_SIGNING_KEY`.
