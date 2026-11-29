import { Item, M, P, T, check, num, same } from './lib';

const G = P.GEOMETRY;
const cm = (x: number | string) => `${x} ס"מ`;
const sq = (x: number | string) => `${x} סמ"ר`;
const mk = (tier: Item['tier'], prompt: string, correct: string, wrong: string[], steps: string[], hint?: string, diagram?: Item['diagram']): Item => ({ tier, topic: G, prompt, correct, wrong, steps, hint, diagram });
const U = (x: number | string) => `${M(x)} ס"מ`;
const A2 = (x: number | string) => `${M(x)} סמ"ר`;
const pi = (k: number) => (k === 1 ? '\\pi' : `${num(k)}\\pi`);

// ---------------------------------------------------------------- VERY EASY
function rectArea(w: number, h: number): Item {
  const a = w * h;
  return mk(T.VERY_EASY, `מהו שטח המלבן שבציור, שאורכו ${U(w)} ורוחבו ${U(h)}?`, A2(a), [A2(2 * (w + h)), A2(w + h), A2(a + w), A2(a - h)],
    [`שטח מלבן = אורך כפול רוחב.`, `${M(`${w} \\cdot ${h} = ${a}`)} סמ"ר.`], 'שטח מלבן = אורך $\\times$ רוחב', { type: 'rectangle', width: cm(w), height: cm(h) });
}
function rectPerim(w: number, h: number): Item {
  const p = 2 * (w + h);
  return mk(T.VERY_EASY, `מהו היקף המלבן שבציור, שאורכו ${U(w)} ורוחבו ${U(h)}?`, U(p), [U(w * h), U(w + h), U(p + 2), U(p - 4)],
    [`היקף מלבן = סכום כל הצלעות = ${M('2(a + b)')}.`, `${M(`2(${w} + ${h}) = 2 \\cdot ${w + h} = ${p}`)} ס"מ.`], 'היקף מלבן = $2 \\times (a + b)$', { type: 'rectangle', width: cm(w), height: cm(h) });
}
function squareArea(s: number): Item {
  return mk(T.VERY_EASY, `אורך צלע של ריבוע הוא ${U(s)}. מהו שטחו?`, A2(s * s), [A2(4 * s), A2(2 * s), A2(s * s + s), A2(s * s - s)],
    [`שטח ריבוע = צלע כפול צלע.`, `${M(`${s} \\cdot ${s} = ${s * s}`)} סמ"ר.`]);
}
function squareSide(p: number): Item {
  return mk(T.VERY_EASY, `היקף ריבוע הוא ${U(p)}. מהו אורך צלעו?`, U(p / 4), [U(p / 2), U(p * 4), U(p / 4 + 2), U((p / 4) * (p / 4))],
    [`לריבוע ארבע צלעות שוות.`, `${M(`${p} \\div 4 = ${p / 4}`)} ס"מ.`]);
}
function triArea(b: number, h: number): Item {
  const a = (b * h) / 2;
  check(Number.isInteger(a), 'triArea int');
  return mk(T.VERY_EASY, `בסיס של משולש הוא ${U(b)} והגובה לבסיס הוא ${U(h)}. מהו שטח המשולש?`, A2(a), [A2(b * h), A2(b + h), A2(a + b), A2(a * 2 + 2)],
    [`שטח משולש = בסיס כפול גובה, חלקי $2$.`, `${M(`\\frac{${b} \\cdot ${h}}{2} = \\frac{${b * h}}{2} = ${a}`)} סמ"ר.`], 'שטח משולש = $\\frac{\\text{בסיס} \\times \\text{גובה}}{2}$');
}
function thirdAngle(a: number, b: number): Item {
  const c = 180 - a - b;
  return mk(T.VERY_EASY, `במשולש שתי זוויות הן ${M(`${a}°`)} ו־${M(`${b}°`)}. מהי הזווית השלישית?`, M(`${c}°`), [M(`${a + b}°`), M(`${180 - a}°`), M(`${c + 10}°`), M(`${360 - a - b}°`)],
    [`סכום זוויות במשולש הוא ${M('180°')}.`, `${M(`180 - ${a} - ${b} = ${c}`)}, כלומר ${M(`${c}°`)}.`], 'סכום זוויות במשולש הוא $180°$');
}
function supplementary(a: number): Item {
  return mk(T.VERY_EASY, `זווית אחת היא ${M(`${a}°`)}. זווית צמודה לה מהווה יחד איתה קו ישר. מהי הזווית הצמודה?`, M(`${180 - a}°`), [M(`${90 - a}°`), M(`${360 - a}°`), M(`${a}°`), M(`${180 - a + 10}°`)],
    [`זוויות צמודות מרכיבות קו ישר, וסכומן ${M('180°')}.`, `${M(`180 - ${a} = ${180 - a}`)}, כלומר ${M(`${180 - a}°`)}.`]);
}
function circleRadius(d: number): Item {
  return mk(T.VERY_EASY, `קוטר של עיגול הוא ${U(d)}. מהו הרדיוס?`, U(d / 2), [U(d * 2), U(d), U(d / 2 + 2)],
    [`הרדיוס הוא חצי מהקוטר.`, `${M(`${d} \\div 2 = ${d / 2}`)} ס"מ.`], undefined, { type: 'circle', diameter: cm(d) });
}
function rectMissing(a: number, w: number): Item {
  check(a % w === 0, 'rectMissing');
  const h = a / w;
  return mk(T.VERY_EASY, `שטח מלבן הוא ${A2(a)} ורוחבו ${U(w)}. מהו אורכו?`, U(h), [U(a - w), U(a * w), U(h + 2), U(a / 2)],
    [`שטח = אורך כפול רוחב, לכן אורך = שטח חלקי רוחב.`, `${M(`${a} \\div ${w} = ${h}`)} ס"מ.`]);
}
function boxVolume(a: number, b: number, c: number): Item {
  const v = a * b * c;
  return mk(T.VERY_EASY, `מידות תיבה הן ${U(a)}, ${U(b)} ו־${U(c)}. מהו נפחה?`, `${M(v)} סמ"ק`, [`${M(a + b + c)} סמ"ק`, `${M(2 * (a * b + b * c + a * c))} סמ"ק`, `${M(v + a * b)} סמ"ק`, `${M(a * b)} סמ"ק`],
    [`נפח תיבה = אורך כפול רוחב כפול גובה.`, `${M(`${a} \\cdot ${b} \\cdot ${c} = ${v}`)} סמ"ק.`]);
}

// ---------------------------------------------------------------- EASY
function pythHyp(a: number, b: number, c: number): Item {
  same(a * a + b * b, c * c, 'pythHyp');
  return mk(T.EASY, `במשולש ישר זווית אורכי הניצבים הם ${U(a)} ו־${U(b)}. מהו אורך היתר?`, U(c), [U(a + b), U(Math.abs(b * b - a * a)), U(c + 1), U((a * a + b * b) / 2)].filter((s) => !s.includes('.')),
    [`לפי משפט פיתגורס: ${M('a^2 + b^2 = c^2')}.`, `${M(`${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}`)}.`, `${M(`c = \\sqrt{${c * c}} = ${c}`)} ס"מ.`], '$a^2 + b^2 = c^2$',
    { type: 'right_triangle', legA: cm(a), legB: cm(b), hypotenuse: '?' });
}
function pythLeg(a: number, b: number, c: number): Item {
  same(a * a + b * b, c * c, 'pythLeg');
  return mk(T.EASY, `במשולש ישר זווית היתר באורך ${U(c)} ואחד הניצבים באורך ${U(a)}. מהו אורך הניצב השני?`, U(b), [U(c - a), U(c + a), U(b + 1), U(Math.sqrt(c * c + a * a) % 1 === 0 ? Math.sqrt(c * c + a * a) : c * a / 2)],
    [`לפי פיתגורס: ${M(`${a}^2 + b^2 = ${c}^2`)}.`, `${M(`b^2 = ${c * c} - ${a * a} = ${b * b}`)}.`, `${M(`b = ${b}`)} ס"מ.`], '$a^2 + b^2 = c^2$',
    { type: 'right_triangle', legA: cm(a), legB: '?', hypotenuse: cm(c) });
}
function circleArea(r: number): Item {
  return mk(T.EASY, `מהו שטח עיגול שרדיוסו ${U(r)}? (השאירו את התשובה באמצעות ${M('\\pi')})`, A2(pi(r * r)), [A2(pi(2 * r)), A2(pi(r)), A2(pi(2 * r * r)), A2(pi(r * r * r))],
    [`שטח עיגול = ${M('\\pi r^2')}.`, `${M(`\\pi \\cdot ${r}^2 = ${pi(r * r)}`)} סמ"ר.`], 'שטח עיגול = $\\pi r^2$', { type: 'circle', radius: cm(r) });
}
function circleCirc(r: number): Item {
  return mk(T.EASY, `מהו היקף עיגול שרדיוסו ${U(r)}? (השאירו את התשובה באמצעות ${M('\\pi')})`, U(pi(2 * r)), [U(pi(r * r)), U(pi(r)), U(pi(4 * r)), U(pi(r / 2))],
    [`היקף עיגול = ${M('2\\pi r')}.`, `${M(`2 \\cdot \\pi \\cdot ${r} = ${pi(2 * r)}`)} ס"מ.`], 'היקף עיגול = $2\\pi r$', { type: 'circle', radius: cm(r) });
}
function circleFromDiam(d: number): Item {
  const r = d / 2;
  return mk(T.EASY, `קוטר של עיגול הוא ${U(d)}. מהו שטחו? (השאירו את התשובה באמצעות ${M('\\pi')})`, A2(pi(r * r)), [A2(pi(d * d)), A2(pi(d)), A2(pi(2 * d)), A2(pi(r))],
    [`מחשבים רדיוס: ${M(`${d} \\div 2 = ${r}`)} ס"מ.`, `שטח = ${M(`\\pi r^2 = \\pi \\cdot ${r}^2 = ${pi(r * r)}`)} סמ"ר.`], 'שימו לב: בנוסחה מציבים רדיוס, לא קוטר.', { type: 'circle', diameter: cm(d) });
}
function isoBase(top: number): Item {
  const b = (180 - top) / 2;
  check(Number.isInteger(b), 'isoBase');
  return mk(T.EASY, `במשולש שווה שוקיים זווית הראש היא ${M(`${top}°`)}. מהי כל אחת מזוויות הבסיס?`, M(`${b}°`), [M(`${180 - top}°`), M(`${top}°`), M(`${b + 10}°`), M(`${(180 - top) / 4}°`)],
    [`סכום הזוויות במשולש ${M('180°')}, ולכן שתי זוויות הבסיס יחד: ${M(`180 - ${top} = ${180 - top}`)}.`, `בשווה שוקיים זוויות הבסיס שוות: ${M(`${180 - top} \\div 2 = ${b}`)}, כלומר ${M(`${b}°`)}.`], undefined,
    { type: 'isosceles_triangle', base: 'בסיס', side: 'שוק', topAngle: `${top}°`, baseAngle: '?' });
}
function trapArea(a: number, b: number, h: number): Item {
  const s = ((a + b) * h) / 2;
  check(Number.isInteger(s), 'trapArea');
  return mk(T.EASY, `מהו שטח הטרפז שבציור, שבסיסיו ${U(a)} ו־${U(b)} וגובהו ${U(h)}?`, A2(s), [A2((a + b) * h), A2(a * b * h / 2), A2(s + h), A2(a * h)].filter((x) => !x.includes('.')),
    [`שטח טרפז = סכום הבסיסים כפול הגובה, חלקי $2$.`, `${M(`\\frac{(${a} + ${b}) \\cdot ${h}}{2} = \\frac{${(a + b) * h}}{2} = ${s}`)} סמ"ר.`], 'שטח טרפז = $\\frac{(a+b) \\cdot h}{2}$',
    { type: 'trapezoid', topBase: cm(a), bottomBase: cm(b), height: cm(h) });
}
function rectDiag(w: number, h: number, d: number): Item {
  same(w * w + h * h, d * d, 'rectDiag');
  return mk(T.EASY, `במלבן שצלעותיו ${U(w)} ו־${U(h)} מהו אורך האלכסון?`, U(d), [U(w + h), U(d + 1), U(w * h), U(Math.abs(h * h - w * w))],
    [`האלכסון והצלעות יוצרים משולש ישר זווית, והאלכסון הוא היתר.`, `${M(`d^2 = ${w}^2 + ${h}^2 = ${w * w} + ${h * h} = ${d * d}`)}.`, `${M(`d = ${d}`)} ס"מ.`], '$d^2 = a^2 + b^2$',
    { type: 'rectangle', width: cm(w), height: cm(h), diagonal: '?' });
}
function cylinder(r: number, h: number): Item {
  const v = r * r * h;
  return mk(T.EASY, `מהו נפח גליל שרדיוס בסיסו ${U(r)} וגובהו ${U(h)}? (השאירו את התשובה באמצעות ${M('\\pi')})`, `${M(pi(v))} סמ"ק`, [`${M(pi(2 * r * h))} סמ"ק`, `${M(pi(r * h))} סמ"ק`, `${M(pi(r * r))} סמ"ק`, `${M(pi(v + r))} סמ"ק`],
    [`נפח גליל = שטח הבסיס כפול הגובה = ${M('\\pi r^2 h')}.`, `${M(`\\pi \\cdot ${r}^2 \\cdot ${h} = ${pi(v)}`)} סמ"ק.`], 'נפח גליל = $\\pi r^2 h$');
}
function polyAngles(n: number, name: string): Item {
  const s = (n - 2) * 180;
  return mk(T.EASY, `מהו סכום הזוויות הפנימיות ב${name} (${M(n)} צלעות)?`, M(`${s}°`), [M(`${n * 180}°`), M(`${s - 180}°`), M(`${(n - 1) * 180}°`), M(`${360}°`)],
    [`מחלקים את המצולע למשולשים מקודקוד אחד: מתקבלים ${M(`${n} - 2 = ${n - 2}`)} משולשים.`, `בכל משולש ${M('180°')}: ${M(`${n - 2} \\cdot 180 = ${s}`)}, כלומר ${M(`${s}°`)}.`], 'סכום זוויות במצולע בעל $n$ צלעות: $(n-2) \\cdot 180°$');
}
function similarScale(a: number, b: number, c: number): Item {
  // triangles similar: side a corresponds to b; find x corresponding to c : x = c*b/a
  check((c * b) % a === 0, 'similarScale');
  const x = (c * b) / a;
  return mk(T.EASY, `שני משולשים דומים. צלע של $${a}$ ס"מ במשולש הראשון מתאימה לצלע של $${b}$ ס"מ במשולש השני. צלע אחרת במשולש הראשון היא ${U(c)}. מהו אורך הצלע המתאימה לה במשולש השני?`, U(x), [U(c + (b - a)), U(c * a / b), U(b + c), U(x + 2)].filter((s) => !s.includes('.')),
    [`במשולשים דומים היחס בין צלעות מתאימות קבוע: ${M(`\\frac{${b}}{${a}}`)}.`, `${M(`x = ${c} \\cdot \\frac{${b}}{${a}} = ${x}`)} ס"מ.`], 'משולשים דומים: צלעות מתאימות באותו יחס.');
}

// ---------------------------------------------------------------- MEIMAD
function ladder(L: number, d: number, h: number): Item {
  same(L * L, d * d + h * h, 'ladder');
  return mk(T.MEIMAD, `סולם באורך ${M(L)} מטרים מוצב על הקרקע כך שרגליו במרחק ${M(d)} מטרים מהקיר. לאיזה גובה על הקיר מגיע הסולם?`, `${M(h)} מטרים`, [`${M(L - d)} מטרים`, `${M(L + d)} מטרים`, `${M(h + 1)} מטרים`, `${M(Math.round(Math.sqrt(L * L + d * d) * 10) / 10)} מטרים`],
    [`הקיר, הקרקע והסולם יוצרים משולש ישר זווית, והסולם הוא היתר.`, `${M(`h^2 = ${L}^2 - ${d}^2 = ${L * L} - ${d * d} = ${h * h}`)}.`, `${M(`h = ${h}`)} מטרים.`], '$a^2 + b^2 = c^2$',
    { type: 'right_triangle', legA: `${d} מ'`, legB: '?', hypotenuse: `${L} מ'` });
}
function rectFromDiag(d: number, w: number, h: number): Item {
  same(w * w + h * h, d * d, 'rectFromDiag');
  return mk(T.MEIMAD, `במלבן אלכסון באורך ${U(d)} וצלע אחת באורך ${U(w)}. מהו שטח המלבן?`, A2(w * h), [A2(d * w), A2(w * w), A2(w * h + w), A2((d * h) / 2)].filter((s) => !s.includes('.')),
    [`מציאת הצלע השנייה לפי פיתגורס: ${M(`h^2 = ${d}^2 - ${w}^2 = ${d * d - w * w}`)}, ולכן ${M(`h = ${h}`)} ס"מ.`, `שטח: ${M(`${w} \\cdot ${h} = ${w * h}`)} סמ"ר.`], undefined,
    { type: 'rectangle', width: cm(w), height: '?', diagonal: cm(d) });
}
function ring(R: number, r: number): Item {
  return mk(T.MEIMAD, `שני עיגולים בעלי מרכז משותף: רדיוס הגדול ${U(R)} ורדיוס הקטן ${U(r)}. מהו שטח הטבעת שביניהם? (השאירו באמצעות ${M('\\pi')})`, A2(pi(R * R - r * r)), [A2(pi((R - r) * (R - r))), A2(pi(R * R + r * r)), A2(pi(R - r)), A2(pi(2 * (R - r)))],
    [`שטח הטבעת = שטח העיגול הגדול פחות שטח העיגול הקטן.`, `${M(`\\pi \\cdot ${R}^2 - \\pi \\cdot ${r}^2 = ${pi(R * R)} - ${pi(r * r)} = ${pi(R * R - r * r)}`)} סמ"ר.`, `שימו לב: אי אפשר להפחית את הרדיוסים ולהעלות בריבוע. מחשבים כל שטח לחוד.`], '$\\pi R^2 - \\pi r^2$');
}
function sector(r: number, ang: number): Item {
  const k = (r * r * ang) / 360;
  check(Number.isInteger(k), 'sector int');
  return mk(T.MEIMAD, `גזרה של עיגול שרדיוסו ${U(r)} וזווית המרכז שלה ${M(`${ang}°`)}. מהו שטח הגזרה? (השאירו באמצעות ${M('\\pi')})`, A2(pi(k)), [A2(pi(r * r)), A2(pi(k * 2)), A2(pi(ang / 360 * r)), A2(pi(k + r))].filter((s) => !s.includes('.')),
    [`הגזרה היא ${M(`\\frac{${ang}}{360}`)} מהעיגול.`, `שטח העיגול: ${M(`\\pi \\cdot ${r}^2 = ${pi(r * r)}`)}.`, `שטח הגזרה: ${M(`\\frac{${ang}}{360} \\cdot ${pi(r * r)} = ${pi(k)}`)} סמ"ר.`]);
}
function isoArea(base: number, side: number, h: number): Item {
  same(h * h + (base / 2) * (base / 2), side * side, 'isoArea');
  const a = (base * h) / 2;
  return mk(T.MEIMAD, `במשולש שווה שוקיים אורך הבסיס ${U(base)} ואורך כל שוק ${U(side)}. מהו שטח המשולש?`, A2(a), [A2((base * side) / 2), A2(base * h), A2(a + base), A2(side * h / 2)].filter((s) => !s.includes('.')),
    [`הגובה לבסיס חוצה אותו, ויוצר משולש ישר זווית עם חצי הבסיס ${M(base / 2)} והשוק ${M(side)} כיתר.`, `${M(`h^2 = ${side}^2 - ${base / 2}^2 = ${side * side - (base / 2) ** 2}`)}, ולכן ${M(`h = ${h}`)} ס"מ.`, `שטח: ${M(`\\frac{${base} \\cdot ${h}}{2} = ${a}`)} סמ"ר.`], undefined,
    { type: 'isosceles_triangle', base: cm(base), side: cm(side) });
}
function trapHeight(a: number, b: number, leg: number, h: number): Item {
  // isosceles trapezoid
  const off = (b - a) / 2;
  same(off * off + h * h, leg * leg, 'trapHeight');
  const area = ((a + b) * h) / 2;
  return mk(T.MEIMAD, `בטרפז שווה שוקיים הבסיסים ${U(a)} ו־${U(b)}, וכל שוק באורך ${U(leg)}. מהו שטח הטרפז?`, A2(area), [A2(((a + b) * leg) / 2), A2((a + b) * h), A2(area + h), A2(a * b)].filter((s) => !s.includes('.')),
    [`מורידים שני גבהים מהבסיס הקצר. כל אחד חותך מהבסיס הארוך קטע של ${M(`\\frac{${b} - ${a}}{2} = ${off}`)} ס"מ.`, `בכל משולש ישר זווית: ${M(`h^2 = ${leg}^2 - ${off}^2 = ${leg * leg - off * off}`)}, ולכן ${M(`h = ${h}`)} ס"מ.`, `שטח: ${M(`\\frac{(${a} + ${b}) \\cdot ${h}}{2} = ${area}`)} סמ"ר.`]);
}
function exteriorAngle(n: number): Item {
  const e = 360 / n;
  check(Number.isInteger(e), 'ext int');
  return mk(T.MEIMAD, `מהי הזווית הפנימית במצולע משוכלל בעל ${M(n)} צלעות?`, M(`${180 - e}°`), [M(`${e}°`), M(`${(n - 2) * 180}°`), M(`${180 - e + 10}°`), M(`${180 - 2 * e}°`)],
    [`סכום הזוויות החיצוניות בכל מצולע הוא ${M('360°')}, ובמצולע משוכלל הן שוות: ${M(`360 \\div ${n} = ${e}`)}, כלומר ${M(`${e}°`)}.`, `זווית פנימית וחיצונית משלימות ל־${M('180°')}: ${M(`180 - ${e} = ${180 - e}`)}, כלומר ${M(`${180 - e}°`)}.`]);
}
function inscribed(c: number): Item {
  return mk(T.MEIMAD, `זווית מרכזית במעגל היא ${M(`${c}°`)}. מהי זווית היקפית הנשענת על אותה קשת?`, M(`${c / 2}°`), [M(`${c}°`), M(`${c * 2}°`), M(`${180 - c}°`), M(`${c / 2 + 10}°`)],
    [`זווית היקפית שווה למחצית הזווית המרכזית הנשענת על אותה קשת.`, `${M(`${c} \\div 2 = ${c / 2}`)}, כלומר ${M(`${c / 2}°`)}.`], 'זווית היקפית = חצי מהמרכזית על אותה קשת');
}
function sphere(r: number): Item {
  // volume (4/3) pi r^3 ; r multiple of 3 gives integer coefficient
  check(r % 3 === 0, 'sphere');
  const k = (4 * r * r * r) / 3;
  return mk(T.MEIMAD, `מהו נפח כדור שרדיוסו ${U(r)}? (השאירו באמצעות ${M('\\pi')})`, `${M(pi(k))} סמ"ק`, [`${M(pi(r * r * r))} סמ"ק`, `${M(pi(4 * r * r))} סמ"ק`, `${M(pi(2 * r * r * r / 3))} סמ"ק`, `${M(pi(k * 3))} סמ"ק`],
    [`נפח כדור = ${M('\\frac{4}{3}\\pi r^3')}.`, `${M(`\\frac{4}{3} \\cdot \\pi \\cdot ${r}^3 = \\frac{4}{3} \\cdot ${r * r * r}\\pi = ${pi(k)}`)} סמ"ק.`], 'נפח כדור = $\\frac{4}{3}\\pi r^3$');
}
function areaRatio(a: number, b: number, area: number): Item {
  // similar triangles; sides ratio a:b ; area first = area; second = area*b²/a²
  check((area * b * b) % (a * a) === 0, 'areaRatio');
  const x = (area * b * b) / (a * a);
  return mk(T.MEIMAD, `שני משולשים דומים ויחס הדמיון בין צלעותיהם הוא ${M(`${a}:${b}`)}. שטח המשולש הראשון ${A2(area)}. מהו שטח המשולש השני?`, A2(x), [A2((area * b) / a), A2(area + (b - a)), A2(area * b * b), A2(x + area)].filter((s) => !s.includes('.')),
    [`יחס השטחים הוא ריבוע יחס הדמיון: ${M(`${a}^2 : ${b}^2 = ${a * a} : ${b * b}`)}.`, `${M(`x = ${area} \\cdot \\frac{${b * b}}{${a * a}} = ${x}`)} סמ"ר.`], 'יחס שטחים = (יחס דמיון)$^2$');
}
function squareSemi(s: number): Item {
  // square with side s (even), semicircle on one side with diameter s: area = s^2 + pi*s^2/8
  const k = (s * s) / 8;
  check(Number.isInteger(k), 'squareSemi');
  return mk(T.MEIMAD, `על צלע של ריבוע שאורכה ${U(s)} בנוי חצי עיגול החוצה החוצה מהריבוע (הצלע היא קוטר חצי העיגול). מהו השטח הכולל של הצורה? (השאירו באמצעות ${M('\\pi')})`.replace('החוצה החוצה', 'החוצה'), `${M(`${s * s} + ${pi(k)}`)} סמ"ר`, [`${M(`${s * s} + ${pi(s * s / 2)}`)} סמ"ר`, `${M(`${s * s} + ${pi(k * 2)}`)} סמ"ר`, `${M(`${s * s} + ${pi(s / 2)}`)} סמ"ר`, `${M(`${s * s} - ${pi(k)}`)} סמ"ר`].filter((x) => !x.includes('.')),
    [`שטח הריבוע: ${M(`${s}^2 = ${s * s}`)} סמ"ר.`, `רדיוס חצי העיגול: ${M(`${s} \\div 2 = ${s / 2}`)} ס"מ. שטח חצי עיגול: ${M(`\\frac{1}{2} \\pi \\cdot ${(s / 2) ** 2} = ${pi(k)}`)} סמ"ר.`, `סך הכול: ${M(`${s * s} + ${pi(k)}`)} סמ"ר.`]);
}

export function geometry(): Item[] {
  return [
    // very easy (16)
    rectArea(9, 6), rectArea(12, 7),
    rectPerim(9, 4), rectPerim(15, 6),
    squareArea(9), squareSide(48),
    triArea(12, 5), triArea(14, 8),
    thirdAngle(50, 70), thirdAngle(35, 95),
    supplementary(65),
    circleRadius(14),
    rectMissing(72, 9), rectMissing(96, 8),
    boxVolume(4, 5, 6), boxVolume(3, 7, 10),
    // easy (16)
    pythHyp(3, 4, 5), pythHyp(5, 12, 13), pythHyp(8, 15, 17),
    pythLeg(6, 8, 10), pythLeg(7, 24, 25),
    circleArea(6), circleCirc(7), circleFromDiam(10),
    isoBase(40), isoBase(70),
    trapArea(6, 10, 4), trapArea(8, 14, 5),
    rectDiag(9, 12, 15),
    cylinder(3, 10),
    polyAngles(6, 'משושה'),
    similarScale(4, 10, 6),
    // meimad (16)
    ladder(13, 5, 12), ladder(10, 6, 8),
    rectFromDiag(17, 8, 15), rectFromDiag(25, 7, 24),
    ring(10, 6), ring(9, 4),
    sector(12, 60), sector(6, 120),
    isoArea(10, 13, 12), isoArea(16, 17, 15),
    trapHeight(6, 14, 5, 3),
    exteriorAngle(10),
    inscribed(110),
    sphere(6),
    areaRatio(2, 3, 20),
    squareSemi(8),
  ];
}
