import { Fr, Item, M, P, T, check, fr, gcd, intSolutions, num, rawFrac, same, sgn } from './lib';

const W = P.WORD_PROBLEMS;
const sh = (x: number) => `${M(num(x))} ש"ח`;
const mk = (tier: Item['tier'], prompt: string, correct: string, wrong: string[], steps: string[], hint?: string): Item => ({ tier, topic: W, prompt, correct, wrong, steps, hint });

// ---------------------------------------------------------------- VERY EASY
function shopTotal(n1: number, p1: number, n2: number, p2: number, item1: string, item2: string): Item {
  const ans = n1 * p1 + n2 * p2;
  return mk(T.VERY_EASY, `דנה קנתה ${M(n1)} ${item1} במחיר ${sh(p1)} כל אחד, ו־${M(n2)} ${item2} במחיר ${sh(p2)} ליחידה. כמה שילמה בסך הכול?`,
    sh(ans), [sh(n1 + p1 + n2 + p2), sh(ans - p1), sh((n1 + n2) * (p1 + p2)), sh(ans + p2)],
    [`${item1}: ${M(`${n1} \\cdot ${p1} = ${n1 * p1}`)} ש"ח.`, `${item2}: ${M(`${n2} \\cdot ${p2} = ${n2 * p2}`)} ש"ח.`, `סך הכול: ${M(`${n1 * p1} + ${n2 * p2} = ${ans}`)} ש"ח.`]);
}
function change(pay: number, n: number, p: number): Item {
  const ans = pay - n * p;
  check(ans > 0, 'change positive');
  return mk(T.VERY_EASY, `יוסי קנה ${M(n)} מחברות במחיר ${sh(p)} כל אחת ושילם בשטר של ${sh(pay)}. כמה עודף קיבל?`,
    sh(ans), [sh(n * p), sh(pay + n * p), sh(pay - p), sh(ans + p)],
    [`מחיר המחברות: ${M(`${n} \\cdot ${p} = ${n * p}`)} ש"ח.`, `העודף: ${M(`${pay} - ${n * p} = ${ans}`)} ש"ח.`]);
}
function ageSimple(a: number, d: number, yrs: number): Item {
  const ans = a + d + yrs;
  return mk(T.VERY_EASY, `נועה בת ${M(a)}. אחיה גדול ממנה ב־${M(d)} שנים. בן כמה יהיה אחיה בעוד ${M(yrs)} שנים?`,
    M(ans), [M(a + d), M(a + yrs), M(ans + d), M(ans - 2 * yrs)],
    [`גיל האח כיום: ${M(`${a} + ${d} = ${a + d}`)}.`, `בעוד ${M(yrs)} שנים: ${M(`${a + d} + ${yrs} = ${ans}`)}.`]);
}
function avg3(a: number, b: number, c: number): Item {
  check((a + b + c) % 3 === 0, 'avg3 int');
  const ans = (a + b + c) / 3;
  return mk(T.VERY_EASY, `ציוני שלושה מבחנים הם ${M(a)}, ${M(b)} ו־${M(c)}. מהו הממוצע?`,
    M(ans), [M(b), M(a + b + c), M((a + b + c) / 2), M(ans + 3)],
    [`סכום הציונים: ${M(`${a} + ${b} + ${c} = ${a + b + c}`)}.`, `מחלקים במספר הציונים: ${M(`${a + b + c} \\div 3 = ${ans}`)}.`],
    'ממוצע = סכום חלקי כמות.');
}
function dist(v: number, t: number): Item {
  const ans = v * t;
  return mk(T.VERY_EASY, `רוכב אופניים נוסע במהירות ${M(v)} קמ"ש במשך ${M(t)} שעות. איזה מרחק עבר?`,
    `${M(ans)} ק"מ`, [`${M(v + t)} ק"מ`, `${M(v / t)} ק"מ`, `${M(ans + v)} ק"מ`, `${M(ans - t)} ק"מ`],
    [`מרחק = מהירות כפול זמן.`, `${M(`${v} \\cdot ${t} = ${ans}`)} ק"מ.`], 'מרחק = מהירות $\\times$ זמן');
}
function pagesPerDay(total: number, days: number): Item {
  check(total % days === 0, 'pages int');
  const ans = total / days;
  return mk(T.VERY_EASY, `ספר בן ${M(total)} עמודים נקרא בתוך ${M(days)} ימים, מספר שווה של עמודים בכל יום. כמה עמודים נקראו ביום?`,
    M(ans), [M(total - days), M(total * days), M(ans + days), M(ans * 2)],
    [`מחלקים את מספר העמודים במספר הימים.`, `${M(`${total} \\div ${days} = ${ans}`)} עמודים.`]);
}
function fracClass(n: number, a: number, b: number): Item {
  check(n % b === 0, 'fracClass int');
  const ans = (n / b) * a;
  return mk(T.VERY_EASY, `בכיתה ${M(n)} תלמידים. ${M(rawFrac(a, b))} מהם הם בנות. כמה בנות יש בכיתה?`,
    M(ans), [M(n - ans), M(n / b), M(n - a), M(ans + b), M(ans - 3)],
    [`${M(rawFrac(1, b))} מהכיתה: ${M(`${n} \\div ${b} = ${n / b}`)}.`, `${M(rawFrac(a, b))} מהכיתה: ${M(`${n / b} \\cdot ${a} = ${ans}`)}.`]);
}
function packs(total: number, per: number): Item {
  const ans = Math.ceil(total / per);
  check(total % per !== 0, 'packs not exact');
  return mk(T.VERY_EASY, `צריך ${M(total)} כיסאות לאירוע. הכיסאות נמכרים בחבילות של ${M(per)}. כמה חבילות לפחות צריך לקנות?`,
    M(ans), [M(ans - 1), M(ans + 1), M(Math.round(total / per)), M(total - per)].filter((x) => x !== M(ans)),
    [`מחלקים: ${M(`${total} \\div ${per} \\approx ${Math.round((total / per) * 100) / 100}`)}.`, `אי אפשר לקנות חלק מחבילה, לכן מעגלים כלפי מעלה: ${M(ans)} חבילות.`]);
}

// ---------------------------------------------------------------- EASY
function numberRiddle(k: number, add: number, res: number): Item {
  // k times a number plus add = res
  check((res - add) % k === 0, 'riddle int');
  const x = (res - add) / k;
  check(intSolutions((t) => k * t + add === res).join() === String(x), 'riddle brute');
  return mk(T.EASY, `כופלים מספר ב־${M(k)} ומוסיפים ${M(add)}. מקבלים ${M(res)}. מהו המספר?`,
    M(x), [M((res + add) / k), M(res - add), M(x + k), M(res / k - add + 1)].filter((s) => !s.includes('.')),
    [`נסמן את המספר ב־$x$: ${M(`${k}x + ${add} = ${res}`)}.`, `${M(`${k}x = ${res - add}`)}.`, `${M(`x = ${x}`)}.`]);
}
function agesSum(k: number, s: number): Item {
  // father is k times as old as child; sum = s
  check(s % (k + 1) === 0, 'agesSum int');
  const c = s / (k + 1);
  return mk(T.EASY, `גיל האב גדול פי ${M(k)} מגיל בנו, וסכום גיליהם ${M(s)}. בן כמה האב?`,
    M(k * c), [M(c), M(s - k), M(k * c + c), M(s / 2)],
    [`נסמן את גיל הבן ב־$x$. גיל האב ${M(`${k}x`)}.`, `${M(`x + ${k}x = ${s}`)}, כלומר ${M(`${k + 1}x = ${s}`)}, ולכן ${M(`x = ${c}`)}.`, `גיל האב: ${M(`${k} \\cdot ${c} = ${k * c}`)}.`]);
}
function meet(v1: number, v2: number, d: number): Item {
  check(d % (v1 + v2) === 0, 'meet int');
  const t = d / (v1 + v2);
  same(v1 * t + v2 * t, d, 'meet');
  return mk(T.EASY, `שתי עיירות נמצאות במרחק ${M(d)} ק"מ זו מזו. בו־זמנית יוצאים שני רוכבים זה לקראת זה, אחד במהירות ${M(v1)} קמ"ש והשני ב־${M(v2)} קמ"ש. אחרי כמה שעות הם נפגשים?`,
    `${M(t)} שעות`, [`${M(d / v1)} שעות`.replace(/\.\d+/, (m) => m), `${M(t + 1)} שעות`, `${M(d / Math.abs(v1 - v2))} שעות`, `${M(t * 2)} שעות`],
    [`הרוכבים מתקרבים זה לזה, ולכן המרחק מצטמצם במהירות משותפת: ${M(`${v1} + ${v2} = ${v1 + v2}`)} קמ"ש.`, `זמן = מרחק חלקי מהירות: ${M(`${d} \\div ${v1 + v2} = ${t}`)} שעות.`],
    'כשנעים זה לקראת זה, מחברים מהירויות.');
}
function catchUp(v1: number, v2: number, head: number): Item {
  // slower has head start (km) ; faster speed v2 > v1
  check(head % (v2 - v1) === 0, 'catchUp int');
  const t = head / (v2 - v1);
  return mk(T.EASY, `הולך יצא לדרך במהירות ${M(v1)} קמ"ש. שעה אחר כך (כשהוא כבר ${M(head)} ק"מ מהמוצא) יצא אחריו רוכב באותו כיוון במהירות ${M(v2)} קמ"ש. כעבור כמה שעות מיציאת הרוכב הוא ישיג את ההולך?`,
    `${M(t)} שעות`, [`${M(t + 1)} שעות`, `${M(head / (v1 + v2))} שעות`.replace('.', '.'), `${M(head / v2)} שעות`, `${M(t * 2)} שעות`],
    [`הרוכב מקצר את הפער במהירות ${M(`${v2} - ${v1} = ${v2 - v1}`)} קמ"ש.`, `הפער ההתחלתי הוא ${M(head)} ק"מ, לכן הזמן: ${M(`${head} \\div ${v2 - v1} = ${t}`)} שעות.`],
    'במרדף מחסרים מהירויות.');
}
function taxPrice(base: number, vat: number): Item {
  const ans = (base * (100 + vat)) / 100;
  check(Number.isInteger(ans), 'taxPrice int');
  return mk(T.EASY, `מחיר מוצר לפני מע"מ הוא ${sh(base)}. מע"מ הוא ${M(`${vat}\\%`)}. מה המחיר כולל מע"מ?`,
    sh(ans), [sh(base + vat), sh((base * vat) / 100), sh(base / (1 + vat / 100)), sh(ans + 10)],
    [`סכום המע"מ: ${M(`${base} \\cdot ${rawFrac(vat, 100)} = ${(base * vat) / 100}`)} ש"ח.`, `המחיר כולל מע"מ: ${M(`${base} + ${(base * vat) / 100} = ${ans}`)} ש"ח.`]);
}
function coins(n: number, a: number, b: number, total: number): Item {
  // n coins of a and b shekels totals `total`; how many of value a?
  // x*a + (n-x)*b = total
  const sol = intSolutions((x) => x >= 0 && x <= n && x * a + (n - x) * b === total);
  check(sol.length === 1, 'coins unique');
  const x = sol[0];
  return mk(T.EASY, `בקופסה ${M(n)} מטבעות, חלקם של ${M(a)} ש"ח וחלקם של ${M(b)} ש"ח. סכום כולם ${sh(total)}. כמה מטבעות של ${M(a)} ש"ח יש?`,
    M(x), [M(n - x), M(n / 2), M(x + 2), M(total / (a + b))].filter((s) => !s.includes('.')),
    [`נסמן ב־$x$ את מספר המטבעות של ${M(a)} ש"ח. אז יש ${M(`${n} - x`)} מטבעות של ${M(b)} ש"ח.`, `${M(`${a}x + ${b}(${n} - x) = ${total}`)}.`, `${M(`${a - b}x ${sgn(b * n)} = ${total}`)}, ולכן ${M(`x = ${x}`)}.`, `בדיקה: ${M(`${x} \\cdot ${a} + ${n - x} \\cdot ${b} = ${x * a + (n - x) * b}`)}.`]);
}
function pipes(a: number, b: number): Item {
  const r = fr(1, a).add(fr(1, b));
  const t = fr(1).div(r);
  return mk(T.EASY, `ברז אחד ממלא בריכה ב־${M(a)} שעות וברז שני ממלא אותה ב־${M(b)} שעות. כמה שעות ימלאו אותה שני הברזים יחד?`,
    `${M(t.tex())} שעות`, [`${M(num((a + b) / 2))} שעות`, `${M(a + b)} שעות`, `${M(a * b)} שעות`, `${M(Math.abs(a - b))} שעות`],
    [`בשעה אחת הברז הראשון ממלא ${M(rawFrac(1, a))} מהבריכה והשני ${M(rawFrac(1, b))}.`, `יחד בשעה: ${M(`${rawFrac(1, a)} + ${rawFrac(1, b)} = ${r.tex()}`)}.`, `זמן מילוי: ${M(`1 \\div ${r.tex()} = ${t.tex()}`)} שעות.`],
    'קצב משותף = סכום הקצבים.');
}
function consecutive(n: number, s: number): Item {
  const x = (s - 3) / 3;
  check(Number.isInteger(x), 'consec int');
  const sols = intSolutions((t) => t + (t + 1) + (t + 2) === s);
  check(sols.length === 1 && sols[0] === x, 'consec brute');
  return mk(T.EASY, `סכום שלושה מספרים עוקבים הוא ${M(s)}. מהו המספר הגדול מביניהם?`,
    M(x + 2), [M(x), M(x + 1), M(s / 3 + 2), M(s - 3)],
    [`נסמן את המספרים ${M('x')}, ${M('x + 1')}, ${M('x + 2')}.`, `${M(`3x + 3 = ${s}`)}, ולכן ${M(`x = ${x}`)}.`, `המספר הגדול: ${M(`${x} + 2 = ${x + 2}`)}.`]);
}

// ---------------------------------------------------------------- MEIMAD
function agesPast(a: number, k: number, yrs: number): Item {
  // child now a; parent now p. `yrs` years ago parent was k times child. find parent now.
  // p - yrs = k (a - yrs) -> p = k a - (k-1) yrs
  const p = k * a - (k - 1) * yrs;
  check(p > a && a - yrs > 0, 'agesPast sanity');
  same(p - yrs, k * (a - yrs), 'agesPast check');
  return mk(T.MEIMAD, `בן כיום בן ${M(a)}. לפני ${M(yrs)} שנים היה גיל אביו גדול פי ${M(k)} מגילו של הבן. בן כמה האב כיום?`,
    M(p), [M(k * a), M(p - yrs), M(p + yrs), M(k * (a - yrs))],
    [`לפני ${M(yrs)} שנים גיל הבן היה ${M(`${a} - ${yrs} = ${a - yrs}`)}.`, `גיל האב אז: ${M(`${k} \\cdot ${a - yrs} = ${k * (a - yrs)}`)}.`, `גיל האב כיום: ${M(`${k * (a - yrs)} + ${yrs} = ${p}`)}.`]);
}
function agesFuture(c: number, p: number, k: number): Item {
  // in x years parent is k times child: p + x = k (c + x) -> x = (p - k c)/(k-1)
  check((p - k * c) % (k - 1) === 0, 'agesFuture int');
  const x = (p - k * c) / (k - 1);
  check(x > 0, 'agesFuture positive');
  same(p + x, k * (c + x), 'agesFuture check');
  return mk(T.MEIMAD, `האם בת ${M(p)} ובתה בת ${M(c)}. בעוד כמה שנים גיל האם יהיה גדול פי ${M(k)} מגיל הבת?`,
    `${M(x)} שנים`, [`${M(x + 1)} שנים`, `${M(p - c)} שנים`, `${M(Math.max(1, x - 1))} שנים`, `${M(x * 2)} שנים`],
    [`נסמן ב־$x$ את מספר השנים. בעוד $x$ שנים האם בת ${M(`${p} + x`)} והבת בת ${M(`${c} + x`)}.`, `${M(`${p} + x = ${k}(${c} + x)`)}.`, `${M(`${p} + x = ${k * c} + ${k}x`)}, ולכן ${M(`${p - k * c} = ${k - 1}x`)}.`, `${M(`x = ${x}`)}.`]);
}
function trainsOpp(v1: number, v2: number, l1: number, l2: number, ): Item {
  // length in m, speeds km/h opposite directions; time to pass fully in seconds
  const rel = (v1 + v2) * 1000 / 3600; // m/s
  const t = (l1 + l2) / rel;
  check(Number.isInteger(t), 'trainsOpp int');
  return mk(T.MEIMAD, `שתי רכבות נוסעות בפסים מקבילים זו לקראת זו, האחת באורך ${M(l1)} מטר במהירות ${M(v1)} קמ"ש, והשנייה באורך ${M(l2)} מטר במהירות ${M(v2)} קמ"ש. כמה שניות עובר מרגע שהחזיתות נפגשות עד שהן חולפות זו על פני זו לגמרי?`,
    `${M(t)} שניות`, [`${M(num((l1 + l2) / (v1 + v2)))} שניות`, `${M(num((l1 + l2) / (Math.abs(v1 - v2) / 3.6)))} שניות`, `${M(t * 2)} שניות`, `${M(t + 5)} שניות`],
    [`המהירות היחסית: ${M(`${v1} + ${v2} = ${v1 + v2}`)} קמ"ש. בהמרה למטרים לשנייה מחלקים ב־$3.6$: ${M(`${v1 + v2} \\div 3.6 = ${num(rel)}`)} מ' לשנייה.`, `המרחק שצריך לעבור הוא סכום האורכים: ${M(`${l1} + ${l2} = ${l1 + l2}`)} מטר.`, `זמן: ${M(`${l1 + l2} \\div ${num(rel)} = ${t}`)} שניות.`]);
}
function roundTrip(v1: number, v2: number): Item {
  const avg = fr(2 * v1 * v2, v1 + v2);
  return mk(T.MEIMAD, `נהג נסע מעיר א' לעיר ב' במהירות ${M(v1)} קמ"ש וחזר באותה דרך במהירות ${M(v2)} קמ"ש. מהי המהירות הממוצעת בכל הנסיעה?`,
    `${M(avg.tex())} קמ"ש`, [`${M(num((v1 + v2) / 2))} קמ"ש`, `${M(v1 + v2)} קמ"ש`, `${M(Math.sqrt(v1 * v2) % 1 === 0 ? Math.sqrt(v1 * v2) : v1 * v2 / 10)} קמ"ש`, `${M(avg.n / avg.d + 5)} קמ"ש`],
    [`נניח שהמרחק בכל כיוון הוא ${M('d')}. זמן הלוך ${M(`\\frac{d}{${v1}}`)}, זמן חזרה ${M(`\\frac{d}{${v2}}`)}.`, `מהירות ממוצעת = מרחק כולל חלקי זמן כולל: ${M(`\\frac{2d}{\\frac{d}{${v1}} + \\frac{d}{${v2}}} = \\frac{2 \\cdot ${v1} \\cdot ${v2}}{${v1} + ${v2}} = ${rawFrac(2 * v1 * v2, v1 + v2)}`)}.`, `${avg.d === 1 ? `התוצאה: ${M(avg.n)} קמ"ש.` : `מצמצמים: ${M(avg.tex())} קמ"ש.`}`],
    'מהירות ממוצעת איננה ממוצע המהירויות: מחשבים מרחק כולל חלקי זמן כולל.');
}
function workTogether(a: number, b: number, c: number): Item {
  // a, b alone times; together for c hours then fraction left? ask time to finish alone? Simplify: find time of second alone given together time
  // 1/a + 1/b = 1/t  ; ask b given a and t
  const bb = fr(1).div(fr(1, c).sub(fr(1, a)));
  check(bb.d === 1 && bb.n === b, 'workTogether b');
  return mk(T.MEIMAD, `פועל א' מסיים עבודה לבדו ב־${M(a)} שעות. אם א' ופועל ב' עובדים יחד הם מסיימים אותה ב־${M(c)} שעות. כמה שעות ייקח לפועל ב' לבצע את העבודה לבדו?`,
    `${M(b)} שעות`, [`${M(c - a < 0 ? a - c : c - a)} שעות`, `${M(a + c)} שעות`, `${M(b + 2)} שעות`, `${M(a * c)} שעות`],
    [`בשעה אחת א' מבצע ${M(rawFrac(1, a))} מהעבודה, ושניהם יחד ${M(rawFrac(1, c))}.`, `ב' בשעה: ${M(`${rawFrac(1, c)} - ${rawFrac(1, a)} = ${fr(1, b).tex()}`)}.`, `לכן ב' לבדו מסיים ב־${M(b)} שעות.`]);
}
function tickets(adultP: number, childP: number, n: number, total: number): Item {
  const sol = intSolutions((x) => x >= 0 && x <= n && x * adultP + (n - x) * childP === total);
  check(sol.length === 1, 'tickets unique');
  const x = sol[0];
  return mk(T.MEIMAD, `באירוע נמכרו ${M(n)} כרטיסים: כרטיס מבוגר ב־${sh(adultP)} וכרטיס ילד ב־${sh(childP)}. ההכנסה הכוללת הייתה ${sh(total)}. כמה כרטיסי ילדים נמכרו?`,
    M(n - x), [M(x), M(n / 2), M(n - x + 5), M(x - 5)].filter((s) => !s.includes('.')),
    [`נסמן ב־$x$ את מספר כרטיסי המבוגרים. כרטיסי ילדים: ${M(`${n} - x`)}.`, `${M(`${adultP}x + ${childP}(${n} - x) = ${total}`)}.`, `${M(`${adultP - childP}x = ${total - childP * n}`)}, ולכן ${M(`x = ${x}`)}.`, `כרטיסי ילדים: ${M(`${n} - ${x} = ${n - x}`)}.`]);
}
function compound(P0: number, r: number, yrs: number): Item {
  const ans = Math.round(P0 * Math.pow(1 + r / 100, yrs) * 100) / 100;
  let v = P0; const lines: string[] = [];
  for (let i = 1; i <= yrs; i++) { const nv = Math.round(v * (1 + r / 100) * 100) / 100; lines.push(`אחרי שנה ${i}: ${M(`${num(v)} \\cdot ${num(1 + r / 100)} = ${num(nv)}`)} ש"ח.`); v = nv; }
  same(v, ans, 'compound');
  return mk(T.MEIMAD, `מפקידים ${sh(P0)} בבנק בריבית דריבית של ${M(`${r}\\%`)} לשנה. כמה כסף יהיה בחשבון אחרי ${M(yrs)} שנים?`,
    sh(ans), [sh(P0 + (P0 * r * yrs) / 100), sh(P0 * (1 + (r * yrs) / 100) + 100), sh(Math.round(P0 * Math.pow(1 + r / 100, yrs + 1))), sh(P0 * yrs)],
    [`כל שנה הסכום מוכפל ב־${M(num(1 + r / 100))}.`, ...lines, `בחשבון יהיו ${sh(ans)}.`],
    'ריבית דריבית: סכום $\\times (1 + r)^n$');
}
function mixPrice(a: number, pa: number, b: number, pb: number, ask: 'avg'): Item {
  const avg = (a * pa + b * pb) / (a + b);
  return mk(T.MEIMAD, `מערבבים ${M(a)} ק"ג אגוזים במחיר ${sh(pa)} לק"ג עם ${M(b)} ק"ג שקדים במחיר ${sh(pb)} לק"ג. מהו המחיר ללא רווח של ק"ג תערובת?`,
    sh(avg), [sh((pa + pb) / 2), sh(pa + pb), sh(avg + 4), sh(avg - 3)],
    [`עלות האגוזים: ${M(`${a} \\cdot ${pa} = ${a * pa}`)}. עלות השקדים: ${M(`${b} \\cdot ${pb} = ${b * pb}`)}.`, `עלות כוללת: ${M(`${a * pa + b * pb}`)} ש"ח, משקל כולל: ${M(`${a} + ${b} = ${a + b}`)} ק"ג.`, `מחיר לק"ג: ${M(`${a * pa + b * pb} \\div ${a + b} = ${num(avg)}`)} ש"ח.`],
    'מחיר ממוצע = עלות כוללת חלקי כמות כוללת.');
}

export function wordProblems(): Item[] {
  return [
    // very easy (16)
    shopTotal(3, 12, 2, 15, 'עטים', 'מחברות'), shopTotal(4, 8, 5, 6, 'לחמניות', 'בקבוקי מים'),
    change(100, 4, 15), change(50, 3, 12),
    ageSimple(9, 4, 5), ageSimple(12, 3, 6),
    avg3(70, 84, 89), avg3(60, 75, 90),
    dist(18, 3), dist(24, 4),
    pagesPerDay(180, 6), pagesPerDay(224, 8),
    fracClass(28, 3, 4), fracClass(30, 2, 5),
    packs(50, 12), packs(85, 8),
    // easy (16)
    numberRiddle(4, 7, 39), numberRiddle(6, 5, 53), numberRiddle(3, 12, 45),
    agesSum(4, 50), agesSum(3, 48),
    meet(60, 40, 300), meet(35, 45, 240), meet(12, 18, 90),
    catchUp(6, 9, 6), catchUp(10, 15, 10),
    taxPrice(200, 17), taxPrice(300, 18),
    coins(20, 5, 10, 130), coins(18, 2, 10, 100),
    pipes(6, 3), consecutive(3, 78),
    // meimad (16): (consecutive moved to easy slot? keep count) 
    agesPast(15, 5, 5), agesPast(20, 4, 8),
    agesFuture(8, 38, 3), agesFuture(5, 41, 4),
    trainsOpp(72, 108, 150, 250), trainsOpp(90, 54, 180, 220),
    roundTrip(60, 40), roundTrip(30, 45),
    workTogether(6, 12, 4), workTogether(10, 15, 6),
    tickets(40, 25, 100, 3250), tickets(35, 20, 80, 2200),
    compound(2000, 10, 2), compound(5000, 4, 3),
    mixPrice(3, 40, 2, 60, 'avg'), mixPrice(4, 30, 6, 50, 'avg'),
  ];
}
