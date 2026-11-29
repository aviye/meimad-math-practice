import { Fr, Item, M, P, T, check, fr, gcd, lcm, num, rawFrac, same } from './lib';

const A = P.ARITHMETIC;

// ---------------------------------------------------------------- VERY EASY
function orderOps(a: number, b: number, c: number, d: number): Item {
  const bc = b * c;
  const ans = a + bc - d;
  same(ans, a + b * c - d, 'order of ops');
  return {
    tier: T.VERY_EASY, topic: A,
    prompt: `מהי התוצאה של התרגיל ${M(`${a} + ${b} \\cdot ${c} - ${d}`)}?`,
    correct: M(ans),
    wrong: [M((a + b) * c - d), M(a + b * (c - d)), M(a + bc + d), M((a + b) * (c - d))],
    steps: [
      `לפי סדר פעולות חשבון, כפל קודם לחיבור וחיסור: ${M(`${b} \\cdot ${c} = ${bc}`)}.`,
      `מציבים חזרה בתרגיל: ${M(`${a} + ${bc} - ${d}`)}.`,
      `מחשבים משמאל לימין: ${M(`${a + bc} - ${d} = ${ans}`)}.`,
    ],
    hint: 'כפל וחילוק קודמים לחיבור וחיסור.',
  };
}

function addFr(a: number, b: number, c: number, d: number): Item {
  const x = new Fr(a, b), y = new Fr(c, d);
  const s = x.add(y);
  const L = lcm(b, d);
  check(Math.abs(s.value - (a / b + c / d)) < 1e-12, 'addFr');
  return {
    tier: T.VERY_EASY, topic: A,
    prompt: `מהו הערך של ${M(`${rawFrac(a, b)} + ${rawFrac(c, d)}`)}?`,
    correct: M(s.tex()),
    wrong: [M(rawFrac(a + c, b + d)), M(new Fr(a * c, b * d).tex()), M(x.sub(y).tex()), M(rawFrac(a + c, L))],
    steps: [
      `כדי לחבר שברים מביאים אותם למכנה משותף. המכנה המשותף של ${M(b)} ו־${M(d)} הוא ${M(L)}.`,
      `מרחיבים: ${[b !== L ? M(`${rawFrac(a, b)} = ${rawFrac(a * (L / b), L)}`) : '', d !== L ? M(`${rawFrac(c, d)} = ${rawFrac(c * (L / d), L)}`) : ''].filter(Boolean).join(' ו־')}.`,
      `מחברים את המונים: ${M(`${rawFrac(a * (L / b) + c * (L / d), L)}${s.d !== L ? ` = ${s.tex()}` : ''}`)}.`,
    ],
    hint: 'בחיבור שברים מביאים תחילה למכנה משותף ומחברים רק את המונים.',
  };
}

function percentOf(p: number, n: number): Item {
  const ans = (p * n) / 100;
  check(Number.isInteger(ans), 'percentOf int');
  return {
    tier: T.VERY_EASY, topic: A,
    prompt: `כמה הם ${M(`${p}\\%`)} מתוך ${M(n)}?`,
    correct: M(ans),
    wrong: [M(n / p), M(n - p), M(p * n / 10), M(ans * 2)],
    steps: [
      `אחוז הוא חלק ממאה, לכן ${M(`${p}\\% = ${rawFrac(p, 100)}`)}.`,
      `מחשבים: ${M(`${n} \\cdot ${rawFrac(p, 100)} = ${rawFrac(n * p, 100)} = ${ans}`)}.`,
    ],
    hint: 'חלק = שלם $\\times \\frac{p}{100}$.',
  };
}

function decAddSub(a: number, b: number, c: number): Item {
  const ans = Math.round((a + b - c) * 1000) / 1000;
  return {
    tier: T.VERY_EASY, topic: A,
    prompt: `מהי התוצאה של ${M(`${num(a)} + ${num(b)} - ${num(c)}`)}?`,
    correct: M(ans),
    wrong: [M(ans + 1), M(ans - 1), M(ans + 0.1), M(ans - 0.1)],
    steps: [
      `מחברים: ${M(`${num(a)} + ${num(b)} = ${num(a + b)}`)}.`,
      `מחסירים: ${M(`${num(a + b)} - ${num(c)} = ${num(ans)}`)}.`,
    ],
    hint: 'בחיבור וחיסור עשרוניים מיישרים את הנקודה העשרונית.',
  };
}

function decMul(a: number, b: number): Item {
  const ans = Math.round(a * b * 1e4) / 1e4;
  return {
    tier: T.VERY_EASY, topic: A,
    prompt: `מהי התוצאה של ${M(`${num(a)} \\cdot ${num(b)}`)}?`,
    correct: M(ans),
    wrong: [M(ans * 10), M(ans / 10), M(ans * 100)],
    steps: [
      `מכפילים כאילו אין נקודה עשרונית: ${M(`${Math.round(a * 10)} \\cdot ${Math.round(b * 10)} = ${Math.round(a * 10) * Math.round(b * 10)}`)}.`,
      `בשני המספרים יחד יש שתי ספרות אחרי הנקודה, לכן מחזירים את הנקודה: ${M(num(ans))}.`,
    ],
  };
}

function fracOfNumber(a: number, b: number, n: number): Item {
  check(n % b === 0, 'fracOfNumber');
  const ans = (a * n) / b;
  return {
    tier: T.VERY_EASY, topic: A,
    prompt: `כמה הם ${M(rawFrac(a, b))} מתוך ${M(n)}?`,
    correct: M(ans),
    wrong: [M(n / b), M(a * n), M(n - ans), M(n / a)],
    steps: [
      `מחלקים את ${M(n)} ב־${M(b)} כדי למצוא ${M(rawFrac(1, b))}: ${M(`${n} \\div ${b} = ${n / b}`)}.`,
      `מכפילים ב־${M(a)}: ${M(`${n / b} \\cdot ${a} = ${ans}`)}.`,
    ],
  };
}

function negatives(a: number, b: number, c: number): Item {
  const ans = a + b - c;
  const fmt = (x: number) => (x < 0 ? `(${x})` : String(x));
  return {
    tier: T.VERY_EASY, topic: A,
    prompt: `מהי התוצאה של ${M(`${a} + ${b} - ${fmt(c)}`)}?`,
    correct: M(ans),
    wrong: [M(a + b + c), M(a - b - c), M(-(a + b + c)), M(ans + 2)],
    steps: [
      `חיסור של מספר שלילי הופך לחיבור: ${M(`${a} + ${b} + ${-c}`)}.`,
      `מחשבים: ${M(`${a + b} + ${-c} = ${ans}`)}.`,
    ],
    hint: 'חיסור של מספר שלילי שווה לחיבור של המספר החיובי.',
  };
}

function ratioPart(r1: number, r2: number, total: number, ask: 'big' | 'small'): Item {
  const unit = total / (r1 + r2);
  check(Number.isInteger(unit), 'ratioPart');
  const bigR = Math.max(r1, r2), smallR = Math.min(r1, r2);
  const ans = (ask === 'big' ? bigR : smallR) * unit;
  return {
    tier: T.VERY_EASY, topic: A,
    prompt: `מחלקים ${M(total)} ש"ח בין שני אחים ביחס של ${M(`${r1}:${r2}`)}. כמה ש"ח מקבל ${ask === 'big' ? 'האח שמקבל יותר' : 'האח שמקבל פחות'}?`,
    correct: `${M(ans)} ש"ח`,
    wrong: [`${M((ask === 'big' ? smallR : bigR) * unit)} ש"ח`, `${M(total / 2)} ש"ח`, `${M(total / bigR)} ש"ח`, `${M(ans + unit)} ש"ח`],
    steps: [
      `סכום החלקים הוא ${M(`${r1} + ${r2} = ${r1 + r2}`)}.`,
      `חלק אחד שווה ${M(`${total} \\div ${r1 + r2} = ${unit}`)} ש"ח.`,
      `${ask === 'big' ? 'האח שמקבל יותר' : 'האח שמקבל פחות'} מקבל ${M(`${ask === 'big' ? bigR : smallR} \\cdot ${unit} = ${ans}`)} ש"ח.`,
    ],
  };
}

// ---------------------------------------------------------------- EASY
function fracExpr(a: number, b: number, c: number, d: number, e: number, f: number): Item {
  const sum = fr(a, b).add(fr(c, d));
  const res = sum.div(fr(e, f));
  const L = lcm(b, d);
  check(Math.abs(res.value - (a / b + c / d) / (e / f)) < 1e-12, 'fracExpr');
  return {
    tier: T.EASY, topic: A,
    prompt: `חשבו: ${M(`\\left(${rawFrac(a, b)} + ${rawFrac(c, d)}\\right) \\div ${rawFrac(e, f)}`)}`,
    correct: M(res.tex()),
    wrong: [M(sum.mul(fr(e, f)).tex()), M(sum.tex()), M(fr(a, b).add(fr(c, d).div(fr(e, f))).tex()), M(res.add(fr(1)).tex())],
    steps: [
      `מחשבים קודם את הסוגריים. מכנה משותף: ${M(L)}.`,
      `${M(`${rawFrac(a, b)} + ${rawFrac(c, d)} = ${rawFrac(a * (L / b) + c * (L / d), L)}${sum.d !== L ? ` = ${sum.tex()}` : ''}`)}.`,
      `חילוק בשבר הוא כפל בהופכי: ${M(`${sum.tex()} \\cdot ${rawFrac(f, e)} = ${res.tex()}`)}.`,
    ],
    hint: 'חילוק בשבר = כפל בשבר ההופכי.',
  };
}

function pctChange(from: number, to: number): Item {
  const p = Math.round(((to - from) / from) * 1000) / 10;
  check(Number.isInteger(p), 'pctChange');
  const up = to > from;
  const ap = Math.abs(p);
  return {
    tier: T.EASY, topic: A,
    prompt: `מחיר מוצר ${up ? 'עלה' : 'ירד'} מ־${M(from)} ש"ח ל־${M(to)} ש"ח. בכמה אחוזים ${up ? 'עלה' : 'ירד'} המחיר?`,
    correct: M(`${ap}\\%`),
    wrong: [M(`${Math.round(Math.abs(to - from) / to * 100)}\\%`), M(`${Math.abs(to - from)}\\%`), M(`${ap + 5}\\%`), M(`${Math.max(5, ap - 5)}\\%`), M(`${ap * 2}\\%`), M(`${ap + 10}\\%`)],
    steps: [
      `ההפרש בין המחירים: ${M(`|${to} - ${from}| = ${Math.abs(to - from)}`)}.`,
      `אחוז השינוי נמדד ביחס למחיר המקורי (${M(from)}): ${M(`${rawFrac(Math.abs(to - from), from)} \\cdot 100\\% = ${ap}\\%`)}.`,
    ],
    hint: 'אחוז שינוי = $\\frac{\\text{שינוי}}{\\text{ערך מקורי}} \\cdot 100\\%$.',
  };
}

function discountPrice(price: number, p: number): Item {
  const d = (price * p) / 100;
  check(Number.isInteger(d), 'discountPrice');
  const ans = price - d;
  return {
    tier: T.EASY, topic: A,
    prompt: `מחירה של מעיל הוא ${M(price)} ש"ח. בסוף העונה ניתנה הנחה של ${M(`${p}\\%`)}. מה מחיר המעיל אחרי ההנחה?`,
    correct: `${M(ans)} ש"ח`,
    wrong: [`${M(price - p)} ש"ח`, `${M(d)} ש"ח`, `${M(price + d)} ש"ח`, `${M(ans + d / 2)} ש"ח`],
    steps: [
      `ההנחה בש"ח: ${M(`${price} \\cdot ${rawFrac(p, 100)} = ${d}`)}.`,
      `המחיר אחרי ההנחה: ${M(`${price} - ${d} = ${ans}`)} ש"ח.`,
    ],
    hint: `הנחה של ${p}% משאירה ${100 - p}% מהמחיר.`,
  };
}

function ratioThree(a: number, b: number, c: number, total: number, ask: 'small' | 'big'): Item {
  const s = a + b + c;
  check(total % s === 0, 'ratioThree');
  const u = total / s;
  const ans = (ask === 'small' ? Math.min(a, b, c) : Math.max(a, b, c)) * u;
  return {
    tier: T.EASY, topic: A,
    prompt: `שלושה חברים חילקו ביניהם ${M(total)} ש"ח ביחס של ${M(`${a}:${b}:${c}`)}. כמה ש"ח קיבל ${ask === 'small' ? 'החבר שקיבל הכי מעט' : 'החבר שקיבל הכי הרבה'}?`,
    correct: `${M(ans)} ש"ח`,
    wrong: [`${M((ask === 'small' ? Math.max(a, b, c) : Math.min(a, b, c)) * u)} ש"ח`, `${M(total / 3)} ש"ח`, `${M(u)} ש"ח`, `${M(ans + u)} ש"ח`, `${M(total - ans)} ש"ח`, `${M(total / 4)} ש"ח`],
    steps: [
      `סכום החלקים: ${M(`${a} + ${b} + ${c} = ${s}`)}.`,
      `חלק אחד: ${M(`${total} \\div ${s} = ${u}`)} ש"ח.`,
      `${ask === 'small' ? 'הקטן' : 'הגדול'} מקבל ${M(`${ask === 'small' ? Math.min(a, b, c) : Math.max(a, b, c)} \\cdot ${u} = ${ans}`)} ש"ח.`,
    ],
  };
}

function powRoot1(): Item {
  return {
    tier: T.EASY, topic: A,
    prompt: `חשבו: ${M('2^5 \\div 2^2 + \\sqrt{49}')}`,
    correct: M(15),
    wrong: [M(14), M(11), M(23), M(17)],
    steps: [
      `מחשבים חזקות: ${M('2^5 = 32')} ו־${M('2^2 = 4')}, ולכן ${M('32 \\div 4 = 8')}.`,
      `שורש: ${M('\\sqrt{49} = 7')}.`,
      `מחברים: ${M('8 + 7 = 15')}.`,
    ],
  };
}
function powRoot2(): Item {
  return {
    tier: T.EASY, topic: A,
    prompt: `חשבו: ${M('3^3 - \\sqrt{81} + 2^2')}`,
    correct: M(22),
    wrong: [M(14), M(31), M(20), M(13)],
    steps: [
      `${M('3^3 = 27')}, ${M('\\sqrt{81} = 9')}, ${M('2^2 = 4')}.`,
      `מחשבים משמאל לימין: ${M('27 - 9 + 4 = 18 + 4 = 22')}.`,
    ],
  };
}

function fracToDec(n: number, d: number): Item {
  const v = n / d;
  return {
    tier: T.EASY, topic: A,
    prompt: `איזה מספר עשרוני שווה ל־${M(rawFrac(n, d))}?`,
    correct: M(num(v)),
    wrong: [M(num(d / n)), M(num(v * 10)), M(num(v / 10)), M(`${n}.${d}`)],
    steps: [
      `שבר הוא חילוק של המונה במכנה: ${M(`${n} \\div ${d}`)}.`,
      `מבצעים את החילוק ומקבלים ${M(num(v))}.`,
    ],
  };
}

function whatPercent(part: number, whole: number): Item {
  const p = (part / whole) * 100;
  check(Number.isInteger(p), 'whatPercent');
  return {
    tier: T.EASY, topic: A,
    prompt: `כמה אחוזים הם ${M(part)} מתוך ${M(whole)}?`,
    correct: M(`${p}\\%`),
    wrong: [M(`${Math.round((whole / part) * 100)}\\%`), M(`${part}\\%`), M(`${p + 10}\\%`), M(`${Math.max(5, p - 10)}\\%`)],
    steps: [
      `אחוז החלק מתוך השלם: ${M(`${rawFrac(part, whole)} \\cdot 100\\%`)}.`,
      `${M(`${rawFrac(part, whole)} = ${num(part / whole)}`)}, ולכן התשובה היא ${M(`${p}\\%`)}.`,
    ],
    hint: 'אחוז = חלק חלקי שלם כפול $100\\%$.',
  };
}

function unitPrice(kg1: number, cost1: number, kg2: number): Item {
  const unit = cost1 / kg1;
  check(Number.isInteger(unit), 'unitPrice');
  const ans = unit * kg2;
  return {
    tier: T.EASY, topic: A,
    prompt: `${M(kg1)} ק"ג תפוחים עולים ${M(cost1)} ש"ח. כמה ש"ח יעלו ${M(kg2)} ק"ג תפוחים באותו מחיר לק"ג?`,
    correct: `${M(ans)} ש"ח`,
    wrong: [`${M(cost1 + kg2 - kg1)} ש"ח`, `${M(Math.round((cost1 / kg2) * 100) / 100)} ש"ח`, `${M(cost1 * kg2)} ש"ח`, `${M(ans - unit)} ש"ח`],
    steps: [
      `מחיר ק"ג אחד: ${M(`${cost1} \\div ${kg1} = ${unit}`)} ש"ח.`,
      `מחיר ${M(kg2)} ק"ג: ${M(`${unit} \\cdot ${kg2} = ${ans}`)} ש"ח.`,
    ],
    hint: 'בודקים קודם מה המחיר ליחידה אחת.',
  };
}

// ---------------------------------------------------------------- MEIMAD
function succChanges(p1: number, p2: number): Item {
  // p1, p2 signed percents applied one after another
  const f = (1 + p1 / 100) * (1 + p2 / 100);
  const delta = Math.round((f - 1) * 10000) / 100;
  const txt = (d: number) => (d === 0 ? 'לא השתנה' : d > 0 ? `עלה ב־${M(`${num(d)}\\%`)}` : `ירד ב־${M(`${num(-d)}\\%`)}`);
  const s = (p: number) => (p > 0 ? `עלה ב־${M(`${p}\\%`)}` : `ירד ב־${M(`${-p}\\%`)}`);
  const sg = (p: number) => `${p > 0 ? 'עלייה' : 'ירידה'} של ${M(`${Math.abs(p)}\\%`)}`;
  return {
    tier: T.MEIMAD, topic: A,
    prompt: `מחיר מוצר ${s(p1)}, ולאחר מכן המחיר החדש ${s(p2)}. כיצד השתנה המחיר הסופי ביחס למחיר ההתחלתי?`,
    correct: txt(delta),
    wrong: [txt(p1 + p2), txt(delta + 2), txt(-delta || 1), txt(Math.round(delta / 2))].filter((x) => x !== txt(delta)),
    steps: [
      `נסמן את המחיר ההתחלתי ב־${M(100)} ונחשב שלב אחר שלב.`,
      `אחרי ה${sg(p1)}: ${M(`100 \\cdot ${num(1 + p1 / 100)} = ${num(100 * (1 + p1 / 100))}`)}.`,
      `אחרי ה${sg(p2)}: ${M(`${num(100 * (1 + p1 / 100))} \\cdot ${num(1 + p2 / 100)} = ${num(100 * f)}`)}.`,
      `לעומת ${M(100)} בהתחלה, המחיר ${delta === 0 ? 'לא השתנה' : delta > 0 ? `עלה ב־${M(`${num(delta)}\\%`)}` : `ירד ב־${M(`${num(-delta)}\\%`)}`}.`,
    ],
    hint: 'אחוזים עוקבים לא מתחברים: כופלים בגורמים $1 \\pm \\frac{p}{100}$.',
  };
}

function discountThenRaise(orig: number, d: number, r: number): Item {
  const mid = (orig * (100 - d)) / 100;
  const fin = (mid * (100 + r)) / 100;
  check(Number.isInteger(mid) && Number.isInteger(fin), 'discountThenRaise');
  const f = ((100 - d) * (100 + r)) / 10000;
  return {
    tier: T.MEIMAD, topic: A,
    prompt: `מחיר של מוצר הורד ב־${M(`${d}\\%`)}, ולאחר מכן הועלה ב־${M(`${r}\\%`)}. המחיר הסופי הוא ${M(fin)} ש"ח. מה היה המחיר המקורי?`,
    correct: `${M(orig)} ש"ח`,
    wrong: [`${M(Math.round(fin * (1 + (d - r) / 100)))} ש"ח`, `${M(Math.round(fin / (1 + (r - d) / 100)))} ש"ח`, `${M(Math.round(fin - fin * (r - d) / 100))} ש"ח`, `${M(fin - mid + orig + 40)} ש"ח`],
    steps: [
      `נסמן את המחיר המקורי ב־${M('x')}.`,
      `אחרי ההנחה: ${M(`${num((100 - d) / 100)}x`)}. אחרי ההעלאה: ${M(`${num((100 - d) / 100)}x \\cdot ${num((100 + r) / 100)} = ${num(f)}x`)}.`,
      `מקבלים משוואה: ${M(`${num(f)}x = ${fin}`)}.`,
      `לכן ${M(`x = ${fin} \\div ${num(f)} = ${orig}`)} ש"ח.`,
    ],
  };
}

function powSimplify(a: number, e1: number, k: number, e2: number, e3: number): Item {
  // (a^e1 * (a^k)^e2) / a^e3 = a^(e1 + k*e2 - e3)
  const ex = e1 + k * e2 - e3;
  check(ex >= 0 && ex <= 6, 'powSimplify');
  const ans = Math.pow(a, ex);
  return {
    tier: T.MEIMAD, topic: A,
    prompt: `מהו הערך של ${M(`\\frac{${a}^{${e1}} \\cdot ${a ** k}^{${e2}}}{${a}^{${e3}}}`)}?`,
    correct: M(ans),
    wrong: [M(Math.pow(a, ex + 1)), M(Math.pow(a, Math.max(0, ex - 1))), M(Math.pow(a, e1 + e2 - e3)), M(Math.pow(a, ex + 2))],
    steps: [
      `מביאים הכול לאותו בסיס: ${M(`${a ** k} = ${a}^{${k}}`)}, ולכן ${M(`${a ** k}^{${e2}} = ${a}^{${k * e2}}`)}.`,
      `בכפל חזקות מחברים מעריכים: ${M(`${a}^{${e1}} \\cdot ${a}^{${k * e2}} = ${a}^{${e1 + k * e2}}`)}.`,
      `בחילוק חזקות מחסירים מעריכים: ${M(`${a}^{${e1 + k * e2 - e3}} = ${ans}`)}.`,
    ],
    hint: '$a^m \\cdot a^n = a^{m+n}$, $\\frac{a^m}{a^n} = a^{m-n}$, $(a^m)^n = a^{mn}$',
  };
}

function mixConc(v1: number, c1: number, v2: number, c2: number): Item {
  const salt = (v1 * c1 + v2 * c2) / 100;
  const tot = v1 + v2;
  const ans = (salt / tot) * 100;
  check(Number.isInteger(ans), 'mixConc');
  return {
    tier: T.MEIMAD, topic: A,
    prompt: `מערבבים ${M(v1)} ליטר תמיסה בריכוז ${M(`${c1}\\%`)} עם ${M(v2)} ליטר תמיסה בריכוז ${M(`${c2}\\%`)}. מהו הריכוז של התמיסה המתקבלת?`,
    correct: M(`${ans}\\%`),
    wrong: [M(`${(c1 + c2) / 2}\\%`), M(`${c1 + c2}\\%`), M(`${ans + 4}\\%`), M(`${Math.max(1, ans - 3)}\\%`)],
    steps: [
      `כמות החומר בתמיסה הראשונה: ${M(`${v1} \\cdot ${num(c1 / 100)} = ${num((v1 * c1) / 100)}`)} ליטר.`,
      `כמות החומר בתמיסה השנייה: ${M(`${v2} \\cdot ${num(c2 / 100)} = ${num((v2 * c2) / 100)}`)} ליטר.`,
      `סה"כ חומר: ${M(num(salt))} ליטר, בתוך ${M(`${v1} + ${v2} = ${tot}`)} ליטר תמיסה.`,
      `הריכוז: ${M(`${rawFrac(num(salt) as unknown as number, tot)} = ${num(salt / tot)} = ${ans}\\%`)}.`,
    ],
    hint: 'ריכוז = כמות החומר חלקי כמות התמיסה. לא מחשבים ממוצע פשוט של הריכוזים.',
  };
}

function ratioChain(a1: number, b1: number, b2: number, c2: number): Item {
  const L = lcm(b1, b2);
  const A_ = a1 * (L / b1), C = c2 * (L / b2);
  const g = gcd(A_, C);
  const aa = A_ / g, cc = C / g;
  return {
    tier: T.MEIMAD, topic: A,
    prompt: `נתון ש־${M('A:B = ' + a1 + ':' + b1)} וגם ${M('B:C = ' + b2 + ':' + c2)}. מהו היחס ${M('A:C')}?`,
    correct: M(`${aa}:${cc}`),
    wrong: [M(`${a1}:${c2}`), M(`${a1 * b2}:${b1 * c2 + 1}`), M(`${cc}:${aa}`), M(`${a1 + b2}:${b1 + c2}`)],
    steps: [
      `כדי לחבר את היחסים צריך ש־${M('B')} יהיה אותו מספר בשניהם. המכנה המשותף של ${M(b1)} ו־${M(b2)} הוא ${M(L)}.`,
      `מרחיבים: ${M(`A:B = ${a1 * (L / b1)}:${L}`)} ו־${M(`B:C = ${L}:${c2 * (L / b2)}`)}.`,
      `לכן ${M(`A:C = ${A_}:${C}${g > 1 ? ` = ${aa}:${cc}` : ''}`)}.`,
    ],
  };
}

function complexFrac1(): Item {
  return {
    tier: T.MEIMAD, topic: A,
    prompt: `מהו הערך של ${M('\\frac{1}{\\frac{1}{2} + \\frac{1}{3}}')}?`,
    correct: M('\\frac{6}{5}'),
    wrong: [M('\\frac{5}{6}'), M('5'), M('\\frac{2}{3}'), M('\\frac{3}{2}')],
    steps: [
      `מחשבים קודם את המכנה: ${M('\\frac{1}{2} + \\frac{1}{3} = \\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}')}.`,
      `מחלקים ב־${M('\\frac{5}{6}')} בכפל בהופכי: ${M('1 \\cdot \\frac{6}{5} = \\frac{6}{5}')}.`,
    ],
  };
}

function pctOfPct(p1: number, p2: number, n: number): Item {
  const ans = (((n * p2) / 100) * p1) / 100;
  check(Number.isInteger(ans), 'pctOfPct');
  return {
    tier: T.MEIMAD, topic: A,
    prompt: `כמה הם ${M(`${p1}\\%`)} מתוך ${M(`${p2}\\%`)} מתוך ${M(n)}?`,
    correct: M(ans),
    wrong: [M(Math.round(((n * (p1 + p2)) / 100))), M(ans * 10), M(Math.round((n * p1) / 100)), M(ans / 2)],
    steps: [
      `קודם ${M(`${p2}\\%`)} מתוך ${M(n)}: ${M(`${n} \\cdot ${num(p2 / 100)} = ${num((n * p2) / 100)}`)}.`,
      `אחר כך ${M(`${p1}\\%`)} מהתוצאה: ${M(`${num((n * p2) / 100)} \\cdot ${num(p1 / 100)} = ${ans}`)}.`,
    ],
  };
}

function reversePct(after: number, p: number, up: boolean): Item {
  const f = (100 + (up ? p : -p)) / 100;
  const orig = after / f;
  check(Number.isInteger(orig), 'reversePct');
  return {
    tier: T.MEIMAD, topic: A,
    prompt: `אחרי ${up ? 'התייקרות' : 'הנחה'} של ${M(`${p}\\%`)} מחירו של מוצר הוא ${M(after)} ש"ח. מה היה מחירו לפני ה${up ? 'התייקרות' : 'הנחה'}?`,
    correct: `${M(orig)} ש"ח`,
    wrong: [`${M(Math.round(after * (up ? 1 - p / 100 : 1 + p / 100)))} ש"ח`, `${M(after - p)} ש"ח`, `${M(after + p)} ש"ח`, `${M(orig + 20)} ש"ח`],
    steps: [
      `נסמן את המחיר המקורי ב־${M('x')}. המחיר אחרי השינוי הוא ${M(`${num(f)}x`)}.`,
      `מקבלים: ${M(`${num(f)}x = ${after}`)}.`,
      `לכן ${M(`x = ${after} \\div ${num(f)} = ${orig}`)} ש"ח.`,
    ],
    hint: 'האחוז נמדד מהמחיר המקורי, לכן לא מחסירים אותו מהמחיר החדש.',
  };
}

function biggerBy(p: number): Item {
  const f = 1 + p / 100;
  const q = Math.round((1 - 1 / f) * 10000) / 100;
  check(Number.isInteger(q), 'biggerBy');
  return {
    tier: T.MEIMAD, topic: A,
    prompt: `המספר ${M('a')} גדול מהמספר ${M('b')} ב־${M(`${p}\\%`)}. המספר ${M('b')} קטן מ־${M('a')} בכמה אחוזים?`,
    correct: M(`${q}\\%`),
    wrong: [M(`${p}\\%`), M(`${q + 5}\\%`), M(`${Math.max(1, q - 5)}\\%`), M(`${Math.round(p / 2)}\\%`)],
    steps: [
      `נניח ${M('b = 100')}. אז ${M(`a = ${100 + p}`)}.`,
      `${M('b')} קטן מ־${M('a')} ב־${M(p)} יחידות, וזה ביחס ל־${M('a')}: ${M(`${rawFrac(p, 100 + p)} \\cdot 100\\% = ${q}\\%`)}.`,
    ],
    hint: 'כל אחוז נמדד ביחס לערך שמשווים אליו, לכן ההפרש באחוזים שונה.',
  };
}

export function arithmetic(): Item[] {
  return [
    // very easy (16)
    orderOps(20, 4, 5, 6), orderOps(15, 3, 4, 7),
    addFr(1, 2, 1, 4), addFr(2, 3, 1, 6),
    percentOf(10, 350), percentOf(25, 120), percentOf(75, 60),
    decAddSub(7.5, 2.25, 3.4), decAddSub(12.4, 3.75, 5.9),
    decMul(0.6, 0.4), decMul(1.5, 0.2),
    fracOfNumber(3, 4, 48), fracOfNumber(2, 5, 35),
    negatives(-7, 12, -3),
    ratioPart(2, 3, 40, 'big'), ratioPart(1, 4, 35, 'small'),
    // easy (16)
    fracExpr(1, 2, 1, 3, 5, 6), fracExpr(2, 3, 1, 4, 11, 6),
    pctChange(80, 100), pctChange(250, 200),
    discountPrice(240, 15), discountPrice(560, 35),
    ratioThree(1, 2, 3, 120, 'small'), ratioThree(2, 3, 5, 250, 'big'),
    powRoot1(), powRoot2(),
    fracToDec(3, 8), fracToDec(7, 20),
    whatPercent(18, 60), whatPercent(45, 180),
    unitPrice(5, 45, 8), unitPrice(4, 36, 10),
    // meimad (16)
    succChanges(30, -30), succChanges(10, 20),
    discountThenRaise(500, 20, 30), discountThenRaise(250, 40, 20),
    powSimplify(2, 3, 2, 2, 5), powSimplify(3, 4, 2, 1, 3),
    mixConc(20, 30, 30, 10), mixConc(40, 25, 10, 50),
    ratioChain(2, 3, 4, 5), ratioChain(3, 4, 2, 7),
    complexFrac1(),
    pctOfPct(40, 25, 600),
    reversePct(345, 15, true), reversePct(352, 12, false),
    biggerBy(25), biggerBy(100),
  ];
}
