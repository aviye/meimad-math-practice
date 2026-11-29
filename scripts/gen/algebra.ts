import { Item, M, P, T, check, fr, gcd, intSolutions, lin, num, rawFrac, same, sgn, term } from './lib';

const A = P.ALGEBRA;
const ty = (k: number) => `${k < 0 ? '-' : '+'} ${term(Math.abs(k), 'y')}`;

function solveLin(a: number, b: number, c: number, tier = T.VERY_EASY): Item {
  // a x + b = c
  check((c - b) % a === 0, 'solveLin int');
  const x = (c - b) / a;
  check(intSolutions((t) => a * t + b === c).join() === String(x), 'solveLin brute');
  const rhs = c - b;
  return {
    tier, topic: A,
    prompt: `פתרו את המשוואה: ${M(`${lin(a, b)} = ${c}`)}`,
    correct: M(`x = ${x}`),
    wrong: [M(`x = ${(c + b) / a}`), M(`x = ${c - b + a}`), M(`x = ${-x}`), M(`x = ${x + 1}`), M(`x = ${x - 1}`)].filter((s) => !s.includes('.')),
    steps: [
      `מבודדים את האיבר עם $x$: ${b >= 0 ? 'מחסירים' : 'מוסיפים'} ${M(Math.abs(b))} משני האגפים: ${M(`${term(a)} = ${c} ${b >= 0 ? '-' : '+'} ${Math.abs(b)} = ${rhs}`)}.`,
      a === 1 ? `לכן ${M(`x = ${x}`)}.` : `מחלקים את שני האגפים ב־${M(a)}: ${M(`x = ${rawFrac(rhs, a)} = ${x}`)}.`,
      `בדיקה: ${M(`${a} \\cdot ${x < 0 ? `(${x})` : x} ${sgn(b)} = ${c}`)}.`,
    ],
    hint: 'מבודדים את $x$ בעזרת פעולות הפוכות על שני האגפים.',
  };
}

function evalExpr(a: number, b: number, x: number): Item {
  const ans = a * x + b;
  return {
    tier: T.VERY_EASY, topic: A,
    prompt: `מהו ערך הביטוי ${M(lin(a, b))} כאשר ${M(`x = ${x}`)}?`,
    correct: M(ans),
    wrong: [M(a + x + b), M(a * (x + b)), M(a * x - b), M(a * x * b)],
    steps: [
      `מציבים ${M(`x = ${x}`)}: ${M(`${a} \\cdot ${x < 0 ? `(${x})` : x} ${sgn(b)}`)}.`,
      `קודם כפל: ${M(`${a * x} ${sgn(b)} = ${ans}`)}.`,
    ],
  };
}

function likeTerms(a: number, b: number, c: number): Item {
  const ans = a + b - c;
  return {
    tier: T.VERY_EASY, topic: A,
    prompt: `פשטו את הביטוי: ${M(`${term(a)} + ${term(b)} - ${term(c)}`)}`,
    correct: M(term(ans)),
    wrong: [M(term(a + b + c)), M(term(a - b - c)), M(`${ans}x^2`), M(term(a * b - c))],
    steps: [
      `כל האיברים הם איברים דומים (כולם עם $x$), לכן מחברים ומחסרים את המקדמים.`,
      `${M(`${a} + ${b} - ${c} = ${ans}`)}.`,
      `התוצאה: ${M(term(ans))}.`,
    ],
  };
}

function expandBr(a: number, b: number): Item {
  const c = a * b;
  return {
    tier: T.VERY_EASY, topic: A,
    prompt: `פתחו סוגריים: ${M(`${a}(x ${sgn(b)})`)}`,
    correct: M(lin(a, c)),
    wrong: [M(lin(a, b)), M(lin(1, c)), M(lin(a, -c)), M(lin(a + 1, c))],
    steps: [
      `כופלים כל איבר בתוך הסוגריים ב־${M(a)}.`,
      `${M(`${a} \\cdot x = ${term(a)}`)} וגם ${M(`${a} \\cdot ${b < 0 ? `(${b})` : b} = ${c}`)}.`,
      `התוצאה: ${M(lin(a, c))}.`,
    ],
  };
}

function divEq(a: number, b: number): Item {
  const x = a * b;
  return {
    tier: T.VERY_EASY, topic: A,
    prompt: `פתרו: ${M(`${rawFrac(1, a).replace('1', 'x')} = ${b}`)}`,
    correct: M(`x = ${x}`),
    wrong: [M(`x = ${b / a}`), M(`x = ${x + a}`), M(`x = ${b - a}`), M(`x = ${b + a}`)],
    steps: [
      `כדי לבטל חילוק ב־${M(a)} מכפילים את שני האגפים ב־${M(a)}.`,
      `${M(`x = ${b} \\cdot ${a} = ${x}`)}.`,
    ],
  };
}

function simpleIneq(a: number, b: number, c: number): Item {
  // x + a > b  ->  x > b-a    (a,b,c unused c)
  const r = b - a;
  return {
    tier: T.VERY_EASY, topic: A,
    prompt: `פתרו את האי־שוויון: ${M(`x ${sgn(a)} > ${b}`)}`,
    correct: M(`x > ${r}`),
    wrong: [M(`x < ${r}`), M(`x > ${b + a}`), M(`x \\geq ${r}`), M(`x > ${-r}`)],
    steps: [
      `${a >= 0 ? 'מחסירים' : 'מוסיפים'} ${M(Math.abs(a))} משני האגפים.`,
      `${M(`x > ${b} ${a >= 0 ? '-' : '+'} ${Math.abs(a)} = ${r}`)}.`,
      `כיוון האי־שוויון נשמר כי לא כפלנו במספר שלילי.`,
      `התשובה: ${M(`x > ${r}`)}.`,
    ],
  };
}

// ---------------------------------------------------------------- EASY
function bothSides(a: number, b: number, c: number, d: number): Item {
  // a x + b = c x + d
  check((d - b) % (a - c) === 0, 'bothSides int');
  const x = (d - b) / (a - c);
  check(intSolutions((t) => a * t + b === c * t + d).join() === String(x), 'bothSides brute');
  return {
    tier: T.EASY, topic: A,
    prompt: `פתרו את המשוואה: ${M(`${lin(a, b)} = ${lin(c, d)}`)}`,
    correct: M(`x = ${x}`),
    wrong: [M(`x = ${-x}`), M(`x = ${(d + b) / (a + c)}`), M(`x = ${x + 1}`), M(`x = ${x - 2}`)],
    steps: [
      `מעבירים את האיברים עם $x$ לאגף אחד ואת המספרים לאגף השני: ${M(`${term(a)} - ${term(c)} = ${d} - ${b < 0 ? `(${b})` : b}`)}.`,
      `מפשטים: ${M(`${term(a - c)} = ${d - b}`)}.`,
      `מחלקים ב־${M(a - c)}: ${M(`x = ${x}`)}.`,
      `בדיקה: אגף שמאל ${M(a * x + b)}, אגף ימין ${M(c * x + d)}.`,
    ],
  };
}

function brackets(a: number, b: number, c: number): Item {
  // a(x + b) = c
  check(c % a === 0, 'brackets int');
  const x = c / a - b;
  check(intSolutions((t) => a * (t + b) === c).join() === String(x), 'brackets brute');
  return {
    tier: T.EASY, topic: A,
    prompt: `פתרו את המשוואה: ${M(`${a}(x ${sgn(b)}) = ${c}`)}`,
    correct: M(`x = ${x}`),
    wrong: [M(`x = ${c / a + b}`), M(`x = ${c - b}`), M(`x = ${c / a}`), M(`x = ${c - a * b}`)],
    steps: [
      `אפשר לחלק את שני האגפים ב־${M(a)}: ${M(`x ${sgn(b)} = ${c / a}`)}.`,
      `${b >= 0 ? 'מחסירים' : 'מוסיפים'} ${M(Math.abs(b))}: ${M(`x = ${c / a} ${b >= 0 ? '-' : '+'} ${Math.abs(b)} = ${x}`)}.`,
    ],
  };
}

function system(a: number, b: number, c: number, d: number, kind: 'sub' | 'add', x: number, y: number): Item {
  // x + y = s ; x - y = t   (addition) or y = m x + k substitution style
  if (kind === 'add') {
    const s = x + y, t = x - y;
    return {
      tier: T.EASY, topic: A,
      prompt: `פתרו את מערכת המשוואות: ${M(`x + y = ${s}`)} ו־${M(`x - y = ${t}`)}. מהו ${M('x')}?`,
      correct: M(`x = ${x}`),
      wrong: [M(`x = ${y}`), M(`x = ${s - t}`), M(`x = ${x + 1}`), M(`x = ${s}`)],
      steps: [
        `מחברים את שתי המשוואות, כך ש־$y$ מצטמצם: ${M(`2x = ${s} + ${t < 0 ? `(${t})` : t} = ${s + t}`)}.`,
        `מחלקים ב־$2$: ${M(`x = ${x}`)}.`,
        `מציבים במשוואה הראשונה: ${M(`y = ${s} - ${x} = ${y}`)}. בדיקה במשוואה השנייה: ${M(`${x} - ${y} = ${t}`)}.`,
      ],
    };
  }
  const k = b, m = a; // y = m x + k  and  c x + d y = e
  const e = c * x + d * y;
  check(y === m * x + k, 'system sub consistent');
  return {
    tier: T.EASY, topic: A,
    prompt: `פתרו את מערכת המשוואות: ${M(`y = ${lin(m, k, 'x')}`)} ו־${M(`${lin(c, 0)} + ${term(d, 'y')} = ${e}`)}. מהו ${M('x')}?`,
    correct: M(`x = ${x}`),
    wrong: [M(`x = ${y}`), M(`x = ${x + 1}`), M(`x = ${x - 1}`), M(`x = ${e / c}`)],
    steps: [
      `מציבים את ${M(`y = ${lin(m, k)}`)} במשוואה השנייה: ${M(`${term(c)} + ${d}(${lin(m, k)}) = ${e}`)}.`,
      `פותחים סוגריים ומפשטים: ${M(`${term(c + d * m)} ${sgn(d * k)} = ${e}`)}.`,
      `${M(`${term(c + d * m)} = ${e - d * k}`)}, ולכן ${M(`x = ${x}`)}.`,
      `בדיקה: ${M(`y = ${m} \\cdot ${x} ${sgn(k)} = ${y}`)}, ו־${M(`${c} \\cdot ${x} + ${d} \\cdot ${y} = ${e}`)}.`,
    ],
  };
}

function negCoefIneq(a: number, b: number, c: number): Item {
  // -a x + b < c  -> x > (b-c)/a
  check((b - c) % a === 0, 'negIneq int');
  const r = (b - c) / a;
  return {
    tier: T.EASY, topic: A,
    prompt: `פתרו את האי־שוויון: ${M(`${-a}x ${sgn(b)} < ${c}`)}`,
    correct: M(`x > ${r}`),
    wrong: [M(`x < ${r}`), M(`x > ${-r}`), M(`x < ${-r}`), M(`x > ${r + 1}`)],
    steps: [
      `${b >= 0 ? 'מחסירים' : 'מוסיפים'} ${M(Math.abs(b))} משני האגפים: ${M(`${-a}x < ${c - b}`)}.`,
      `מחלקים ב־${M(-a)}. חילוק במספר שלילי הופך את כיוון האי־שוויון.`,
      `${M(`x > ${(c - b) / -a}`)}.`,
    ],
    hint: 'כפל או חילוק במספר שלילי הופכים את כיוון האי־שוויון.',
  };
}

function fracEq(a: number, b: number, c: number): Item {
  // x/a + x/b = c ; choose so integer
  const L = (a * b) / gcd(a, b);
  const f = fr(1, a).add(fr(1, b));
  const xr = fr(c).div(f);
  check(xr.d === 1, 'fracEq int');
  const x = xr.n;
  same(x / a + x / b, c, 'fracEq check');
  return {
    tier: T.EASY, topic: A,
    prompt: `פתרו את המשוואה: ${M(`\\frac{x}{${a}} + \\frac{x}{${b}} = ${c}`)}`,
    correct: M(`x = ${x}`),
    wrong: [M(`x = ${c * (a + b)}`), M(`x = ${c * a * b}`), M(`x = ${x / 2}`), M(`x = ${x + L}`)],
    steps: [
      `מכפילים את שני האגפים במכנה המשותף ${M(L)}: ${M(`${term(L / a)} + ${term(L / b)} = ${c * L}`)}.`,
      `מחברים: ${M(`${term(L / a + L / b)} = ${c * L}`)}.`,
      `מחלקים: ${M(`x = ${rawFrac(c * L, L / a + L / b)} = ${x}`)}.`,
    ],
  };
}

function factorCommon(a: number, b: number, c: number): Item {
  // a x^2 + a b x  -> a x (x + b)
  const g = a;
  return {
    tier: T.EASY, topic: A,
    prompt: `פרקו לגורמים (הוצאת גורם משותף): ${M(`${g}x^2 ${sgn(g * b)}x`)}`,
    correct: M(`${term(g)}(x ${sgn(b)})`),
    wrong: [M(`${g}(x^2 ${sgn(b)}x)`), M(`x(${g}x ${sgn(b)})`), M(`${term(g)}(x ${sgn(-b)})`), M(`${g}x^2(1 ${sgn(b)})`)],
    steps: [
      `מחפשים את הגורם המשותף הגדול ביותר של שני האיברים: ${M(`${g}x^2`)} ו־${M(`${term(g * b)}`)}. הוא ${M(term(g))}.`,
      `מחלקים כל איבר בגורם המשותף: ${M(`${g}x^2 \\div ${term(g)} = x`)} ו־${M(`${term(g * b)} \\div ${term(g)} = ${b}`)}.`,
      `התוצאה: ${M(`${term(g)}(x ${sgn(b)})`)}.`,
      `בדיקה: פותחים סוגריים וחוזרים לביטוי המקורי.`,
    ],
  };
}

function expandBin(a: number, b: number): Item {
  const s = a + b, p = a * b;
  check(s !== 0, 'expandBin nonzero sum');
  return {
    tier: T.EASY, topic: A,
    prompt: `פתחו סוגריים ופשטו: ${M(`(x ${sgn(a)})(x ${sgn(b)})`)}`,
    correct: M(`x^2 ${sgn(s)}x ${sgn(p)}`),
    wrong: [M(`x^2 ${sgn(p)}`), M(`x^2 ${sgn(s)}x ${sgn(-p)}`), M(`x^2 ${sgn(a * a + b * b)}x ${sgn(p)}`), M(`x^2 ${sgn(s * 2)}x ${sgn(p)}`)],
    steps: [
      `כופלים כל איבר בסוגריים הראשונים בכל איבר בסוגריים השניים: ${M(`x \\cdot x + x \\cdot ${b < 0 ? `(${b})` : b} + ${a < 0 ? `(${a})` : a} \\cdot x + ${a < 0 ? `(${a})` : a} \\cdot ${b < 0 ? `(${b})` : b}`)}.`,
      `${M(`x^2 ${sgn(b)}x ${sgn(a)}x ${sgn(p)}`)}.`,
      `מחברים איברים דומים: ${M(`x^2 ${sgn(s)}x ${sgn(p)}`)}.`,
    ],
  };
}

// ---------------------------------------------------------------- MEIMAD
function quadLarge(r1: number, r2: number, which: 'large' | 'small' | 'sum' | 'prod'): Item {
  const b = -(r1 + r2), c = r1 * r2;
  const sols = intSolutions((t) => t * t + b * t + c === 0);
  check(sols.length === (r1 === r2 ? 1 : 2) && sols.includes(r1) && sols.includes(r2), 'quad brute');
  const lo = Math.min(r1, r2), hi = Math.max(r1, r2);
  const eq = `x^2 ${b === 0 ? '' : (b > 0 ? '+ ' : '- ') + term(Math.abs(b)) + ' '}${sgn(c)}`.replace(/\s+/g, ' ');
  const ask = { large: 'מהו הפתרון הגדול יותר', small: 'מהו הפתרון הקטן יותר', sum: 'מהו סכום הפתרונות', prod: 'מהו מכפלת הפתרונות' }[which];
  const ans = { large: hi, small: lo, sum: hi + lo, prod: hi * lo }[which];
  return {
    tier: T.MEIMAD, topic: A,
    prompt: `נתונה המשוואה ${M(`${eq} = 0`)}. ${ask}?`,
    correct: M(ans),
    wrong: [M(-ans), M(which === 'large' ? lo : hi), M(b), M(c), M(ans + 1), M(-lo - hi)],
    steps: [
      `מחפשים שני מספרים שמכפלתם ${M(c)} וסכומם ${M(-b)}: אלה ${M(lo)} ו־${M(hi)}.`,
      `לכן ${M(`${eq} = (x ${sgn(-lo)})(x ${sgn(-hi)})`)}, והפתרונות הם ${M(`x = ${lo}`)} ו־${M(`x = ${hi}`)}.`,
      `${which === 'large' || which === 'small' ? `התשובה: ${M(ans)}.` : which === 'sum' ? `הסכום: ${M(`${lo} + ${hi < 0 ? `(${hi})` : hi} = ${ans}`)}.` : `המכפלה: ${M(`${lo} \\cdot ${hi < 0 ? `(${hi})` : hi} = ${ans}`)}.`}`,
    ],
    hint: 'פירוק טרינום: מחפשים שני מספרים שמכפלתם האיבר החופשי וסכומם מקדם $x$ (בסימן הפוך).',
  };
}

function system2(a: number, b: number, c: number, d: number, x: number, y: number, ask: 'x' | 'y' | 'sum'): Item {
  const e = a * x + b * y, f = c * x + d * y;
  const det = a * d - b * c;
  check(det !== 0, 'system2 det');
  let found = 0;
  for (let i = -50; i <= 50; i++) for (let j = -50; j <= 50; j++) if (a * i + b * j === e && c * i + d * j === f) { found++; check(i === x && j === y, 'system2 unique'); }
  check(found === 1, 'system2 count');
  const ans = ask === 'x' ? x : ask === 'y' ? y : x + y;
  return {
    tier: T.MEIMAD, topic: A,
    prompt: `פתרו את המערכת: ${M(`${lin(a, 0)} ${ty(b)} = ${e}`)} ו־${M(`${lin(c, 0)} ${ty(d)} = ${f}`)}. ${ask === 'sum' ? 'מהו הסכום $x + y$' : `מהו ${M(ask)}`}?`,
    correct: M(ans),
    wrong: [M(ask === 'x' ? y : x), M(x + y + 1), M(-ans), M(ans + 2), M(x * y)],
    steps: [
      `כדי לבטל את $y$ מכפילים את המשוואה הראשונה ב־${M(d)} ואת השנייה ב־${M(b)}: ${M(`${term(a * d)} ${ty(b * d)} = ${e * d}`)} ו־${M(`${term(c * b)} ${ty(d * b)} = ${f * b}`)}.`,
      `מחסרים את המשוואה השנייה מהראשונה: ${M(`${term(a * d - b * c)} = ${e * d - b * f}`)}, ולכן ${M(`x = ${x}`)}.`,
      `מציבים באחת המשוואות ומקבלים ${M(`y = ${y}`)}.`,
      `בדיקה: ${M(`${a} \\cdot ${x < 0 ? `(${x})` : x} ${sgn(b * y)} = ${e}`)} ו־${M(`${c} \\cdot ${x < 0 ? `(${x})` : x} ${sgn(d * y)} = ${f}`)}.`,
      ask === 'x' ? `התשובה: ${M(`x = ${x}`)}.` : ask === 'y' ? `התשובה: ${M(`y = ${y}`)}.` : `התשובה: ${M(`${x} + ${y < 0 ? `(${y})` : y} = ${x + y}`)}.`,
    ],
  };
}

function sumSquares(x: number, y: number): Item {
  const s = x + y, p = x * y, ans = x * x + y * y;
  same(s * s - 2 * p, ans, 'sumSquares');
  return {
    tier: T.MEIMAD, topic: A,
    prompt: `נתון ${M(`x + y = ${s}`)} ו־${M(`xy = ${p}`)}. מהו הערך של ${M('x^2 + y^2')}?`,
    correct: M(ans),
    wrong: [M(s * s), M(s * s + 2 * p), M(s * s - p), M(ans + 2 * p * 0 + 2)],
    steps: [
      `משתמשים בזהות ${M('(x + y)^2 = x^2 + 2xy + y^2')}.`,
      `לכן ${M('x^2 + y^2 = (x + y)^2 - 2xy')}.`,
      `מציבים: ${M(`${s}^2 - 2 \\cdot ${p < 0 ? `(${p})` : p} = ${s * s} ${p >= 0 ? '-' : '+'} ${Math.abs(2 * p)} = ${ans}`)}.`,
    ],
    hint: '$(x+y)^2 = x^2 + 2xy + y^2$',
  };
}

function fracDenom(k: number, a: number, m: number): Item {
  // k/(x - a) = m  -> x = a + k/m
  check(k % m === 0, 'fracDenom int');
  const x = a + k / m;
  same(k / (x - a), m, 'fracDenom check');
  return {
    tier: T.MEIMAD, topic: A,
    prompt: `פתרו את המשוואה: ${M(`\\frac{${k}}{x ${sgn(-a)}} = ${m}`)}`,
    correct: M(`x = ${x}`),
    wrong: [M(`x = ${k / m}`), M(`x = ${x + 2 * a}`), M(`x = ${a - k / m}`), M(`x = ${k * m + a}`)],
    steps: [
      `המכנה לא יכול להיות אפס, לכן ${M(`x \\neq ${a}`)}.`,
      `מכפילים את שני האגפים ב־${M(`x ${sgn(-a)}`)}: ${M(`${k} = ${m}(x ${sgn(-a)})`)}.`,
      `מחלקים ב־${M(m)}: ${M(`x ${sgn(-a)} = ${k / m}`)}.`,
      `${M(`x = ${a} + ${k / m} = ${x}`)}, ו־${M(x)} שונה מ־${M(a)} ולכן מתאים.`,
    ],
  };
}

function absEq(a: number, b: number, ask: 'sum' | 'prod' | 'dist'): Item {
  const s1 = a + b, s2 = a - b;
  const sols = intSolutions((t) => Math.abs(t - a) === b);
  check(sols.length === 2 && sols.includes(s1) && sols.includes(s2), 'abs brute');
  const ans = ask === 'sum' ? s1 + s2 : ask === 'prod' ? s1 * s2 : Math.abs(s1 - s2);
  const label = { sum: 'מהו סכום הפתרונות', prod: 'מהי מכפלת הפתרונות', dist: 'מהו המרחק בין שני הפתרונות' }[ask];
  return {
    tier: T.MEIMAD, topic: A,
    prompt: `נתונה המשוואה ${M(`|x ${sgn(-a)}| = ${b}`)}. ${label}?`,
    correct: M(ans),
    wrong: [M(ask === 'sum' ? s1 : s1 + s2 + 1), M(b), M(a * b), M(-ans), M(ans + 2)],
    steps: [
      `ערך מוחלט שווה ל־${M(b)} כאשר הביטוי שבתוכו שווה ל־${M(b)} או ל־${M(-b)}.`,
      `${M(`x ${sgn(-a)} = ${b}`)} נותן ${M(`x = ${s1}`)}. ${M(`x ${sgn(-a)} = ${-b}`)} נותן ${M(`x = ${s2}`)}.`,
      ask === 'sum' ? `הסכום: ${M(`${s1} + ${s2 < 0 ? `(${s2})` : s2} = ${ans}`)}.` : ask === 'prod' ? `המכפלה: ${M(`${s1} \\cdot ${s2 < 0 ? `(${s2})` : s2} = ${ans}`)}.` : `המרחק: ${M(`|${s1} - ${s2 < 0 ? `(${s2})` : s2}| = ${ans}`)}.`,
    ],
  };
}

function diffSquares(a: number, b: number): Item {
  const ans = a * a - b * b;
  same((a - b) * (a + b), ans, 'diffSquares');
  return {
    tier: T.MEIMAD, topic: A,
    prompt: `חשבו בעזרת נוסחת הכפל המקוצר: ${M(`${a}^2 - ${b}^2`)}`,
    correct: M(ans),
    wrong: [M((a - b) * (a - b)), M(ans + 2 * b), M(a * a + b * b), M(ans - 10)],
    steps: [
      `משתמשים בזהות ${M('a^2 - b^2 = (a - b)(a + b)')}.`,
      `${M(`${a}^2 - ${b}^2 = (${a} - ${b})(${a} + ${b}) = ${a - b} \\cdot ${a + b}`)}.`,
      `${M(`${a - b} \\cdot ${a + b} = ${ans}`)}.`,
    ],
    hint: '$a^2 - b^2 = (a-b)(a+b)$',
  };
}

function oneRoot(c: number, ask: 'k'): Item {
  const r = Math.sqrt(c);
  check(Number.isInteger(r), 'oneRoot sqrt');
  const k = 2 * r;
  // discriminant k^2 - 4c = 0
  same(k * k - 4 * c, 0, 'oneRoot disc');
  return {
    tier: T.MEIMAD, topic: A,
    prompt: `לאיזה ערך חיובי של ${M('k')} למשוואה ${M(`x^2 + kx + ${c} = 0`)} יש פתרון אחד בלבד?`,
    correct: M(`k = ${k}`),
    wrong: [M(`k = ${r}`), M(`k = ${c}`), M(`k = ${4 * c}`), M(`k = ${k + 2}`)],
    steps: [
      `למשוואה ריבועית יש פתרון אחד כאשר הדיסקרימיננטה שווה לאפס: ${M('\\Delta = b^2 - 4ac = 0')}.`,
      `כאן ${M(`a = 1`)}, ${M('b = k')}, ${M(`c = ${c}`)}: ${M(`k^2 - 4 \\cdot ${c} = 0`)}.`,
      `${M(`k^2 = ${4 * c}`)}, ולכן ${M(`k = ${k}`)} (הערך החיובי).`,
    ],
    hint: 'פתרון יחיד: $\\Delta = b^2 - 4ac = 0$',
  };
}

export function algebra(): Item[] {
  return [
    // very easy (16)
    solveLin(1, 7, 15), solveLin(3, 2, 14), solveLin(5, -4, 21), solveLin(2, 9, 25),
    evalExpr(3, 2, 4), evalExpr(5, -3, 6),
    likeTerms(3, 5, 2), likeTerms(7, 2, 4),
    expandBr(3, 4), expandBr(5, -2),
    divEq(4, 6), divEq(3, 9),
    simpleIneq(3, 10, 0), simpleIneq(-2, 5, 0),
    solveLin(4, -6, 10), solveLin(6, 3, 33),
    // easy (16)
    bothSides(5, 3, 2, 18), bothSides(7, -4, 3, 12), bothSides(4, 9, 6, 1), bothSides(3, 10, 8, -5),
    brackets(3, 2, 21), brackets(4, -5, 12),
    system(0, 0, 0, 0, 'add', 7, 3), system(0, 0, 0, 0, 'add', 9, 4),
    system(2, 1, 3, 2, 'sub', 3, 7),
    negCoefIneq(3, 4, 10), negCoefIneq(2, -3, 5),
    fracEq(2, 3, 10), fracEq(3, 6, 9),
    factorCommon(3, 2, 0), factorCommon(5, -4, 0),
    expandBin(3, 4),
    // meimad (16)
    quadLarge(2, 5, 'large'), quadLarge(-3, 4, 'small'), quadLarge(-6, 2, 'large'),
    quadLarge(3, 7, 'sum'), quadLarge(-2, 9, 'prod'),
    system2(2, 3, 5, -1, 3, 2, 'x'), system2(3, 2, 2, -3, 4, -1, 'y'),
    sumSquares(3, 4), sumSquares(5, -2),
    fracDenom(12, 2, 3), fracDenom(20, -1, 4),
    absEq(3, 5, 'sum'), absEq(-2, 6, 'prod'),
    diffSquares(51, 49),
    oneRoot(9, 'k'), oneRoot(25, 'k'),
  ];
}
