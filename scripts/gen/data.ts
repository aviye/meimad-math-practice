import { Fr, Item, M, P, T, check, fr, num, rawFrac, same } from './lib';

const D = P.DATA_SEQUENCES;
const mk = (tier: Item['tier'], prompt: string, correct: string, wrong: string[], steps: string[], hint?: string, diagram?: Item['diagram']): Item => ({ tier, topic: D, prompt, correct, wrong, steps, hint, diagram });
const list = (xs: number[]) => xs.join(', ');
const lst = (xs: number[]) => M(list(xs));
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);
const fp = (f: Fr) => M(f.tex());

// ---------------------------------------------------------------- VERY EASY
function mean(xs: number[]): Item {
  const s = sum(xs);
  check(s % xs.length === 0, 'mean int');
  const m = s / xs.length;
  return mk(T.VERY_EASY, `מהו הממוצע של המספרים ${lst(xs)}?`, M(m), [M(s), M(m + 1), M(m - 2), M(Math.max(...xs))],
    [`מחברים את כל המספרים: ${M(`${xs.join(' + ')} = ${s}`)}.`, `מחלקים בכמות המספרים (${M(xs.length)}): ${M(`${s} \\div ${xs.length} = ${m}`)}.`], 'ממוצע = סכום חלקי כמות');
}
function medianOdd(xs: number[]): Item {
  const s = sorted(xs);
  const med = s[(s.length - 1) / 2];
  return mk(T.VERY_EASY, `מהי החציון של המספרים ${lst(xs)}?`.replace('מהי החציון', 'מהו החציון'), M(med), [M(xs[(xs.length - 1) / 2]), M(num(sum(xs) / xs.length)), M(s[0]), M(s[s.length - 1])],
    [`מסדרים מהקטן לגדול: ${lst(s)}.`, `יש ${M(s.length)} מספרים, ולכן החציון הוא המספר האמצעי: ${M(med)}.`], 'חציון = המספר האמצעי אחרי סידור');
}
function modeOf(xs: number[]): Item {
  const cnt = new Map<number, number>();
  xs.forEach((x) => cnt.set(x, (cnt.get(x) ?? 0) + 1));
  const best = [...cnt.entries()].sort((a, b) => b[1] - a[1]);
  check(best[0][1] > best[1][1], 'mode unique');
  const mode = best[0][0];
  return mk(T.VERY_EASY, `מהו השכיח (הערך שמופיע הכי הרבה פעמים) ברשימה ${lst(xs)}?`, M(mode), [M(Math.max(...xs)), M(sorted(xs)[(xs.length - 1) >> 1]), M(best[1][0]), M(best[0][1])],
    [`סופרים כמה פעמים מופיע כל מספר.`, `${M(mode)} מופיע ${M(best[0][1])} פעמים, יותר מכל מספר אחר.`, `לכן השכיח הוא ${M(mode)}.`]);
}
function rangeOf(xs: number[]): Item {
  const r = Math.max(...xs) - Math.min(...xs);
  return mk(T.VERY_EASY, `מהו טווח הנתונים ${lst(xs)}?`, M(r), [M(Math.max(...xs)), M(Math.max(...xs) + Math.min(...xs)), M(r + 2), M(r - 1)],
    [`טווח = הערך הגדול ביותר פחות הערך הקטן ביותר.`, `${M(`${Math.max(...xs)} - ${Math.min(...xs)} = ${r}`)}.`], 'טווח = מקסימום $-$ מינימום');
}
function barDiff(title: string, unit: string, bars: Array<[string, number]>, i: number, j: number): Item {
  const d = bars[i][1] - bars[j][1];
  check(d > 0, 'barDiff');
  return mk(T.VERY_EASY, `בתרשים העמודות מוצגת הכמות של ${title}. בכמה ${unit} ${bars[i][0]} גדול מ${bars[j][0]}?`.replace('גדול', 'גבוה'), M(d), [M(bars[i][1] + bars[j][1]), M(bars[i][1]), M(bars[j][1]), M(d + 5)],
    [`קוראים מהתרשים: ${bars[i][0]}: ${M(bars[i][1])}, ${bars[j][0]}: ${M(bars[j][1])}.`, `ההפרש: ${M(`${bars[i][1]} - ${bars[j][1]} = ${d}`)}.`], undefined,
    { type: 'bar_chart', title, yAxisLabel: unit, bars: bars.map(([label, value]) => ({ label, value })) });
}
function barTotal(title: string, unit: string, bars: Array<[string, number]>): Item {
  const s = sum(bars.map((b) => b[1]));
  return mk(T.VERY_EASY, `לפי תרשים העמודות (${title}), מהו הסכום הכולל של כל העמודות?`, M(s), [M(s - bars[0][1]), M(Math.max(...bars.map((b) => b[1]))), M(s + 10), M(s / bars.length === Math.floor(s / bars.length) ? s / bars.length : s + 5)],
    [`קוראים את ערכי העמודות: ${M(bars.map((b) => b[1]).join(', '))}.`, `מחברים: ${M(`${bars.map((b) => b[1]).join(' + ')} = ${s}`)}.`], undefined,
    { type: 'bar_chart', title, yAxisLabel: unit, bars: bars.map(([label, value]) => ({ label, value })) });
}
function tableTotal(title: string, h: [string, string], rows: Array<[string, number]>): Item {
  const s = sum(rows.map((r) => r[1]));
  return mk(T.VERY_EASY, `בטבלה "${title}" מהו סך כל הערכים בעמודה "${h[1]}"?`, M(s), [M(s - rows[0][1]), M(s + 5), M(Math.max(...rows.map((r) => r[1]))), M(s - 10)],
    [`מחברים את כל הערכים בעמודה "${h[1]}": ${M(rows.map((r) => r[1]).join(' + '))}.`, `הסכום: ${M(s)}.`], undefined,
    { type: 'data_table', title, headers: [h[0], h[1]], rows: rows.map((r) => [r[0], String(r[1])]) });
}
function nextArith(a: number, d: number): Item {
  const seq = [a, a + d, a + 2 * d, a + 3 * d];
  const nx = a + 4 * d;
  return mk(T.VERY_EASY, `מהו האיבר הבא בסדרה ${lst(seq)}, ...?`, M(nx), [M(nx + 1), M(nx - 1), M(seq[3] * 2), M(nx + d)],
    [`בודקים את ההפרש בין איברים סמוכים: ${M(`${seq[1]} - ${seq[0]} = ${d}`)}, ${M(`${seq[2]} - ${seq[1]} = ${d}`)}.`, `ההפרש קבוע, לכן מוסיפים ${M(d)} לאיבר האחרון: ${M(`${seq[3]} + ${d} = ${nx}`)}.`]);
}
function probSimple(red: number, blue: number, green: number): Item {
  const tot = red + blue + green;
  const p = fr(red, tot);
  return mk(T.VERY_EASY, `בשקית ${M(red)} כדורים אדומים, ${M(blue)} כחולים ו־${M(green)} ירוקים. מוציאים כדור אחד באקראי. מהי ההסתברות שהכדור אדום?`, fp(p), [fp(fr(1, 3)), fp(fr(blue, tot)), fp(fr(tot - red, tot)), fp(fr(1, 2)), fp(fr(red + 1, tot))],
    [`מספר הכדורים בשקית: ${M(`${red} + ${blue} + ${green} = ${tot}`)}.`, `הסתברות = מקרים רצויים חלקי כל המקרים: ${M(`${rawFrac(red, tot)}${p.d !== tot ? ` = ${p.tex()}` : ''}`)}.`], 'הסתברות = רצויים חלקי כולם');
}

// ---------------------------------------------------------------- EASY
function medianEven(xs: number[]): Item {
  const s = sorted(xs);
  const k = s.length / 2;
  const med = (s[k - 1] + s[k]) / 2;
  return mk(T.EASY, `מהו החציון של המספרים ${lst(xs)}?`, M(med), [M(s[k]), M(s[k - 1]), M(sum(xs) / xs.length === med ? med + 1 : sum(xs) / xs.length), M(xs[k - 1])],
    [`מסדרים מהקטן לגדול: ${lst(s)}.`, `יש ${M(s.length)} מספרים (כמות זוגית), לכן החציון הוא ממוצע שני האמצעיים ${M(s[k - 1])} ו־${M(s[k])}.`, `${M(`\\frac{${s[k - 1]} + ${s[k]}}{2} = ${num(med)}`)}.`]);
}
function missingForMean(known: number[], target: number): Item {
  const need = target * (known.length + 1) - sum(known);
  return mk(T.EASY, `ממוצע ציוני ${M(known.length + 1)} מבחנים הוא ${M(target)}. ${known.length} הציונים הם ${lst(known)}. מהו הציון החסר?`, M(need), [M(target), M(need + known.length), M(sum(known) / known.length), M(need - 5)].filter((s) => !s.includes('.')),
    [`סכום כל הציונים = ממוצע כפול כמות: ${M(`${target} \\cdot ${known.length + 1} = ${target * (known.length + 1)}`)}.`, `סכום הציונים הידועים: ${M(sum(known))}.`, `הציון החסר: ${M(`${target * (known.length + 1)} - ${sum(known)} = ${need}`)}.`]);
}
function nthTerm(a: number, d: number, n: number): Item {
  const ans = a + (n - 1) * d;
  return mk(T.EASY, `בסדרה חשבונית האיבר הראשון הוא ${M(a)} וההפרש הוא ${M(d)}. מהו האיבר ה־${M(n)}?`, M(ans), [M(a + n * d), M(a * n), M(a + d * n - d * 2), M(ans + d)],
    [`נוסחת האיבר הכללי בסדרה חשבונית: ${M('a_n = a_1 + (n - 1)d')}.`, `${M(`a_{${n}} = ${a} + ${n - 1} \\cdot ${d < 0 ? `(${d})` : d} = ${ans}`)}.`], '$a_n = a_1 + (n-1)d$');
}
function geoNext(a: number, q: number): Item {
  const seq = [a, a * q, a * q * q, a * q * q * q];
  const nx = seq[3] * q;
  return mk(T.EASY, `מהו האיבר הבא בסדרה ${lst(seq)}, ...?`, M(nx), [M(seq[3] + (seq[3] - seq[2])), M(nx + q), M(seq[3] * 2), M(nx - a)],
    [`היחס בין איברים סמוכים: ${M(`${seq[1]} \\div ${seq[0]} = ${q}`)}, ${M(`${seq[2]} \\div ${seq[1]} = ${q}`)}.`, `זו סדרה הנדסית שמנתה ${M(q)}. מכפילים את האיבר האחרון: ${M(`${seq[3]} \\cdot ${q} = ${nx}`)}.`]);
}
function probComplement(n: number, k: number): Item {
  // die-like: bag with n tickets numbered 1..n, k are winners; P(not win)
  const p = fr(n - k, n);
  return mk(T.EASY, `בקלפי ${M(n)} פתקים, מהם ${M(k)} פתקים זוכים. מוציאים פתק אחד באקראי. מהי ההסתברות שהפתק אינו זוכה?`, fp(p), [fp(fr(k, n)), fp(fr(1, n)), fp(fr(k + 1, n)), fp(fr(n - k - 1, n))],
    [`מספר הפתקים שאינם זוכים: ${M(`${n} - ${k} = ${n - k}`)}.`, `הסתברות: ${M(`${rawFrac(n - k, n)}${p.d !== n ? ` = ${p.tex()}` : ''}`)}.`, `אפשר גם לחשב כך: ${M(`1 - ${rawFrac(k, n)} = ${p.tex()}`)}.`], 'הסתברות המאורע המשלים: $1 - P$');
}
function freqMean(vals: number[], freqs: number[]): Item {
  const tot = sum(freqs);
  const s = vals.reduce((a, v, i) => a + v * freqs[i], 0);
  check(s % tot === 0, 'freqMean int');
  const m = s / tot;
  return mk(T.EASY, `הטבלה מציגה כמה ספרים קראו תלמידי כיתה בחודש (מ־${vals[0]} עד ${vals[vals.length - 1]} ספרים). מהו ממוצע מספר הספרים לתלמיד?`, M(m), [M(sum(vals) / vals.length), M(s), M(m + 1), M(m - 1)].filter((x) => !x.includes('.')),
    [`מספר התלמידים: ${M(`${freqs.join(' + ')} = ${tot}`)}.`, `סך הספרים: ${M(`${vals.map((v, i) => `${v} \\cdot ${freqs[i]}`).join(' + ')} = ${s}`)}.`, `ממוצע: ${M(`${s} \\div ${tot} = ${m}`)}.`], 'ממוצע משוקלל = סכום (ערך $\\times$ שכיחות) חלקי סך השכיחויות',
    { type: 'data_table', title: `ספרים שנקראו, ${s} ספרים`.replace(`, ${s} ספרים`, ' בחודש'), headers: ['מספר ספרים', 'מספר תלמידים'], rows: vals.map((v, i) => [String(v), String(freqs[i])]) });
}
function barPercent(label: string, bars: Array<[string, number]>, idx: number): Item {
  const tot = sum(bars.map((b) => b[1]));
  const pc = (bars[idx][1] * 100) / tot;
  check(Number.isInteger(pc), 'barPercent int');
  return mk(T.EASY, `בתרשים מוצגים תלמידים לפי ${label}. כמה אחוזים מכלל התלמידים הם ${bars[idx][0]}?`, M(`${pc}\\%`), [M(`${bars[idx][1]}\\%`), M(`${Math.round(pc) + 10}\\%`), M(`${Math.max(5, pc - 5)}\\%`), M(`${pc * 2}\\%`)],
    [`סך כל התלמידים: ${M(`${bars.map((b) => b[1]).join(' + ')} = ${tot}`)}.`, `החלק של ${bars[idx][0]}: ${M(`\\frac{${bars[idx][1]}}{${tot}} \\cdot 100\\% = ${pc}\\%`)}.`], undefined,
    { type: 'bar_chart', title: `תלמידים לפי ${label}`, yAxisLabel: 'תלמידים', bars: bars.map(([l, v]) => ({ label: l, value: v })) });
}
function sumFirst(a: number, d: number, n: number): Item {
  const last = a + (n - 1) * d;
  const s = (n * (a + last)) / 2;
  let brute = 0; for (let i = 0; i < n; i++) brute += a + i * d;
  same(s, brute, 'sumFirst');
  return mk(T.EASY, `מהו סכום ${M(n)} האיברים הראשונים בסדרה החשבונית ${M(`${a}, ${a + d}, ${a + 2 * d}, \\ldots`)}?`, M(s), [M(last * n), M(s + last), M(n * a + d), M(s - a)],
    [`האיבר האחרון: ${M(`a_{${n}} = ${a} + ${n - 1} \\cdot ${d} = ${last}`)}.`, `סכום סדרה חשבונית: ${M(`S_n = \\frac{n(a_1 + a_n)}{2} = \\frac{${n} \\cdot (${a} + ${last})}{2} = ${s}`)}.`], '$S_n = \\frac{n(a_1 + a_n)}{2}$');
}
function outfits(a: number, b: number, c: number): Item {
  return mk(T.EASY, `לדנה ${M(a)} חולצות, ${M(b)} מכנסיים ו־${M(c)} זוגות נעליים. כמה תלבושות שונות אפשר להרכיב מחולצה, מכנסיים ונעליים?`, M(a * b * c), [M(a + b + c), M(a * b), M(a * b * c - a), M(a * b + c)],
    [`בוחרים חולצה (${M(a)} אפשרויות), מכנסיים (${M(b)}) ונעליים (${M(c)}).`, `עקרון הכפל: ${M(`${a} \\cdot ${b} \\cdot ${c} = ${a * b * c}`)}.`], 'עקרון הכפל: מכפילים את מספר האפשרויות בכל בחירה');
}

// ---------------------------------------------------------------- MEIMAD
function meanAdd(xs: number[], extra: number): Item {
  const n = xs.length, s = sum(xs);
  check(s % n === 0 && (s + extra) % (n + 1) === 0, 'meanAdd int');
  const m1 = s / n, m2 = (s + extra) / (n + 1);
  return mk(T.MEIMAD, `ממוצע ${M(n)} מספרים הוא ${M(m1)}. מוסיפים עוד מספר ${M(extra)}. מהו הממוצע החדש?`, M(m2), [M((m1 + extra) / 2), M(m1), M(m2 + 1), M(m2 - 2)].filter((x) => !x.includes('.')),
    [`סכום המספרים המקוריים: ${M(`${m1} \\cdot ${n} = ${s}`)}.`, `אחרי ההוספה: סכום ${M(`${s} + ${extra} = ${s + extra}`)} ו־${M(n + 1)} מספרים.`, `ממוצע חדש: ${M(`${s + extra} \\div ${n + 1} = ${m2}`)}.`],
    'מהממוצע מחזירים לסכום: סכום = ממוצע $\\times$ כמות.');
}
function combinedMean(n1: number, m1: number, n2: number, m2: number): Item {
  const m = (n1 * m1 + n2 * m2) / (n1 + n2);
  check(Number.isInteger(m), 'combinedMean int');
  return mk(T.MEIMAD, `בכיתה א' ${M(n1)} תלמידים וממוצע הציונים שלהם ${M(m1)}. בכיתה ב' ${M(n2)} תלמידים וממוצע הציונים שלהם ${M(m2)}. מהו ממוצע הציונים של כל התלמידים יחד?`, M(m), [M((m1 + m2) / 2), M(m1 + m2), M(m + 2), M(m - 2)].filter((x) => !x.includes('.')),
    [`סכום ציוני כיתה א': ${M(`${n1} \\cdot ${m1} = ${n1 * m1}`)}. סכום ציוני כיתה ב': ${M(`${n2} \\cdot ${m2} = ${n2 * m2}`)}.`, `סכום כולל: ${M(n1 * m1 + n2 * m2)}, מספר תלמידים: ${M(n1 + n2)}.`, `ממוצע כולל: ${M(`${n1 * m1 + n2 * m2} \\div ${n1 + n2} = ${m}`)}.`, `שימו לב: זה לא הממוצע של שני הממוצעים, כי הכיתות שונות בגודלן.`]);
}
function tableWeighted(vals: number[], freqs: number[], ask: 'median' | 'mode'): Item {
  const flat: number[] = [];
  vals.forEach((v, i) => { for (let j = 0; j < freqs[i]; j++) flat.push(v); });
  const tot = flat.length;
  const med = tot % 2 ? flat[(tot - 1) / 2] : (flat[tot / 2 - 1] + flat[tot / 2]) / 2;
  const modeI = freqs.indexOf(Math.max(...freqs));
  const ans = ask === 'median' ? med : vals[modeI];
  check(ask === 'median' || freqs.filter((f) => f === freqs[modeI]).length === 1, 'tableWeighted unique mode');
  return mk(T.MEIMAD, `הטבלה מציגה את התפלגות מספר האחים של תלמידי כיתה. מהו ${ask === 'median' ? 'החציון' : 'השכיח'} של מספר האחים?`, M(ans), [M(vals[Math.floor(vals.length / 2)]), M(Math.max(...vals)), M(sum(vals) / vals.length === ans ? ans + 1 : num(sum(vals) / vals.length).slice(0, 4)), M(freqs[modeI])].filter((x) => x !== M(ans)),
    ask === 'median'
      ? [`מספר התלמידים: ${M(`${freqs.join(' + ')} = ${tot}`)}.`, `החציון נמצא במקום ${tot % 2 ? M((tot + 1) / 2) : `${M(tot / 2)} ו־${M(tot / 2 + 1)}`} ברשימה המסודרת.`, `סופרים שכיחויות מצטברות עד שמגיעים למקום זה: הערך הוא ${M(ans)}.`]
      : [`השכיחות הגדולה ביותר היא ${M(freqs[modeI])}, והיא של הערך ${M(vals[modeI])}.`, `לכן השכיח הוא ${M(ans)}.`],
    undefined, { type: 'data_table', title: 'מספר אחים בכיתה', headers: ['מספר אחים', 'מספר תלמידים'], rows: vals.map((v, i) => [String(v), String(freqs[i])]) });
}
function arithTwoTerms(i: number, ai: number, j: number, aj: number, n: number): Item {
  const d = (aj - ai) / (j - i);
  check(Number.isInteger(d), 'arithTwoTerms d');
  const a1 = ai - (i - 1) * d;
  const ans = a1 + (n - 1) * d;
  return mk(T.MEIMAD, `בסדרה חשבונית ${M(`a_{${i}} = ${ai}`)} ו־${M(`a_{${j}} = ${aj}`)}. מהו ${M(`a_{${n}}`)}?`, M(ans), [M(ans + d), M(ans - d), M(a1 + n * d), M(aj + (n - j) * (d + 1))],
    [`ההפרש: ${M(`d = \\frac{${aj} - ${ai}}{${j} - ${i}} = ${d}`)}.`, `האיבר הראשון: ${M(`a_1 = ${ai} - ${i - 1} \\cdot ${d < 0 ? `(${d})` : d} = ${a1}`)}.`, `${M(`a_{${n}} = ${a1} + ${n - 1} \\cdot ${d < 0 ? `(${d})` : d} = ${ans}`)}.`]);
}
function gauss(n: number): Item {
  const s = (n * (n + 1)) / 2;
  let b = 0; for (let i = 1; i <= n; i++) b += i;
  same(s, b, 'gauss');
  return mk(T.MEIMAD, `מהו הסכום ${M(`1 + 2 + 3 + \\ldots + ${n}`)}?`, M(s), [M(n * n), M(s + n), M(n * (n - 1) / 2), M(s * 2)],
    [`זו סדרה חשבונית עם ${M(n)} איברים, האיבר הראשון ${M(1)} והאחרון ${M(n)}.`, `${M(`S = \\frac{${n} \\cdot (1 + ${n})}{2} = \\frac{${n * (n + 1)}}{2} = ${s}`)}.`], '$S = \\frac{n(n+1)}{2}$');
}
function geoSum(a: number, q: number, n: number): Item {
  let s = 0; for (let i = 0; i < n; i++) s += a * q ** i;
  const f = (a * (q ** n - 1)) / (q - 1);
  same(f, s, 'geoSum');
  const terms = Array.from({ length: n }, (_, i) => a * q ** i);
  return mk(T.MEIMAD, `מהו סכום ${M(n)} האיברים הראשונים בסדרה ההנדסית ${M(`${terms.slice(0, 3).join(', ')}, \\ldots`)}?`, M(s), [M(a * q ** n), M(s + a), M(n * (a + a * q ** (n - 1)) / 2), M(s - q)].filter((x) => !x.includes('.')),
    [`האיברים: ${M(terms.join(', '))}.`, `אפשר לחבר ישירות: ${M(`${terms.join(' + ')} = ${s}`)}.`, `או בנוסחה: ${M(`S_n = a_1 \\cdot \\frac{q^n - 1}{q - 1} = ${a} \\cdot \\frac{${q}^{${n}} - 1}{${q} - 1} = ${s}`)}.`]);
}
function probTwo(red: number, blue: number): Item {
  const tot = red + blue;
  const p = fr(red, tot).mul(fr(red - 1, tot - 1));
  return mk(T.MEIMAD, `בקופסה ${M(red)} כדורים אדומים ו־${M(blue)} כחולים. מוציאים שני כדורים בזה אחר זה בלי החזרה. מהי ההסתברות ששניהם אדומים?`, fp(p), [fp(fr(red, tot).mul(fr(red, tot))), fp(fr(red, tot)), fp(fr(red * 2, tot)), fp(fr(red - 1, tot))],
    [`בהוצאה הראשונה: ${M(rawFrac(red, tot))}.`, `בלי החזרה נשארו ${M(tot - 1)} כדורים, ומהם ${M(red - 1)} אדומים: ${M(rawFrac(red - 1, tot - 1))}.`, `כופלים: ${M(`${rawFrac(red, tot)} \\cdot ${rawFrac(red - 1, tot - 1)} = ${p.tex()}`)}.`], 'הסתברות של שני מאורכים עוקבים: מכפילים, ומעדכנים את המספרים אחרי כל הוצאה.'.replace('מאורכים', 'מאורעות'));
}
function choose(n: number, k: number, what: string): Item {
  let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i;
  return mk(T.MEIMAD, `מתוך ${M(n)} ${what} רוצים לבחור ${M(k)} (הסדר לא חשוב). בכמה דרכים אפשר לעשות זאת?`, M(c), [M(n * k), M(c * 2), M(Array.from({ length: k }, (_, i) => n - i).reduce((a, b) => a * b, 1)), M(c + n)],
    [`מספר הבחירות: ${M(`\\binom{${n}}{${k}} = \\frac{${Array.from({ length: k }, (_, i) => n - i).join(' \\cdot ')}}{${Array.from({ length: k }, (_, i) => k - i).join(' \\cdot ')}}`)}.`, `${M(`= ${c}`)}.`, `אם הסדר היה חשוב היינו מקבלים יותר אפשרויות, אבל כאן כל קבוצה נספרת פעם אחת.`], 'צירופים: $\\binom{n}{k} = \\frac{n!}{k!(n-k)!}$');
}
function medianOutlier(xs: number[], newVal: number): Item {
  const s = sorted(xs), s2 = sorted([...xs, newVal]);
  const med = s[(s.length - 1) / 2];
  const med2 = (s2[s2.length / 2 - 1] + s2[s2.length / 2]) / 2;
  return mk(T.MEIMAD, `נתונים המספרים ${lst(xs)}. מוסיפים אליהם את המספר ${M(newVal)}. מהו החציון החדש?`, M(med2), [M(med), M(newVal), M(sum([...xs, newVal]) / (xs.length + 1)), M(med2 + 1)].filter((x) => !x.includes('.') || x === M(med2)),
    [`מסדרים את הרשימה החדשה: ${lst(s2)}.`, `יש ${M(s2.length)} מספרים, לכן החציון הוא ממוצע שני האמצעיים: ${M(`\\frac{${s2[s2.length / 2 - 1]} + ${s2[s2.length / 2]}}{2} = ${num(med2)}`)}.`]);
}
function handshakes(n: number): Item {
  const c = (n * (n - 1)) / 2;
  return mk(T.MEIMAD, `${M(n)} אנשים נפגשים ולחצו ידיים, כל שניים בדיוק פעם אחת. כמה לחיצות ידיים היו?`, M(c), [M(n * (n - 1)), M(n * n), M(c + n), M(2 * n)],
    [`כל אדם לוחץ יד ל־${M(n - 1)} האחרים: ${M(`${n} \\cdot ${n - 1} = ${n * (n - 1)}`)}.`, `כל לחיצה נספרה פעמיים (פעם מכל צד), לכן מחלקים ב־$2$: ${M(c)}.`]);
}
function barProb(title: string, bars: Array<[string, number]>, idx: number): Item {
  const tot = sum(bars.map((b) => b[1]));
  const p = fr(bars[idx][1], tot);
  return mk(T.MEIMAD, `בתרשים מספר התלמידים בכל שכבה בבית הספר. בוחרים תלמיד באקראי. מהי ההסתברות שהוא מ${bars[idx][0]}?`, fp(p), [fp(fr(bars[idx][1], tot - bars[idx][1])), fp(fr(1, bars.length)), fp(fr(tot - bars[idx][1], tot)), fp(fr(bars[idx][1], tot + 10))],
    [`סך כל התלמידים: ${M(`${bars.map((b) => b[1]).join(' + ')} = ${tot}`)}.`, `הסתברות: ${M(`${rawFrac(bars[idx][1], tot)}${p.d !== tot ? ` = ${p.tex()}` : ''}`)}.`], undefined,
    { type: 'bar_chart', title, yAxisLabel: 'תלמידים', bars: bars.map(([l, v]) => ({ label: l, value: v })) });
}

export function dataSequences(): Item[] {
  return [
    // very easy (16)
    mean([4, 8, 6, 10, 7]), mean([12, 15, 9, 16]), mean([20, 25, 30]),
    medianOdd([9, 3, 7, 5, 11]), medianOdd([14, 2, 8, 20, 6]),
    modeOf([3, 5, 5, 7, 2, 5, 9]), modeOf([8, 4, 8, 6, 8, 4]),
    rangeOf([14, 6, 22, 9, 18]),
    barDiff('ספרים שנקראו בכל שבוע', 'ספרים', [['שבוע א׳', 12], ['שבוע ב׳', 20], ['שבוע ג׳', 15], ['שבוע ד׳', 9]], 1, 3),
    barDiff('ביקורים בגן ציבורי', 'מבקרים', [['יום א׳', 40], ['יום ב׳', 55], ['יום ג׳', 35]], 1, 2),
    barTotal('כדורים שנמכרו בכל חודש', 'כדורים', [['ינואר', 30], ['פברואר', 45], ['מרץ', 25], ['אפריל', 50]]),
    tableTotal('ציוני בוחן', ['תלמיד', 'ציון'], [['דנה', 85], ['יוסי', 90], ['רוני', 75]]),
    nextArith(5, 3), nextArith(40, 7),
    probSimple(3, 4, 5), probSimple(5, 2, 3),
    // easy (16)
    medianEven([12, 4, 8, 6]), medianEven([15, 3, 9, 21, 12, 6]),
    missingForMean([70, 80, 85], 80), missingForMean([60, 90], 75),
    nthTerm(7, 4, 12), nthTerm(50, -3, 15),
    geoNext(2, 3), geoNext(3, 2),
    probComplement(20, 5), probComplement(12, 3),
    freqMean([1, 2, 3, 4], [2, 3, 8, 7]), freqMean([0, 1, 2, 3], [2, 3, 8, 7]),
    barPercent('חוג שבחרו', [['שחמט', 10], ['ציור', 20], ['כדורגל', 30], ['תיאטרון', 40]], 2),
    barPercent('שפה שנלמדת', [['אנגלית', 40], ['ערבית', 25], ['צרפתית', 10], ['רוסית', 25]], 1), sumFirst(3, 4, 10),
    outfits(4, 3, 2),
    // meimad (16)
    meanAdd([10, 12, 14, 8, 6], 40), meanAdd([5, 7, 9], 11),
    combinedMean(20, 80, 30, 70), combinedMean(10, 90, 40, 65),
    tableWeighted([0, 1, 2, 3], [5, 9, 4, 2], 'median'), tableWeighted([1, 2, 3, 4], [3, 4, 9, 4], 'mode'),
    arithTwoTerms(3, 11, 8, 36, 20), arithTwoTerms(5, 2, 9, -14, 12),
    gauss(100),
    geoSum(3, 2, 6),
    probTwo(5, 3), probTwo(4, 6),
    choose(8, 3, 'תלמידים'), choose(10, 2, 'ספרים'),
    handshakes(12),
    barProb('שכבות', [['כיתה ז׳', 60], ['כיתה ח׳', 90], ['כיתה ט׳', 50]], 1),
  ].slice(0, 48);
}
