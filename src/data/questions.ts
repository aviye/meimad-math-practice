import { DifficultyTier, MathTopic, Question } from '../types/math';
import { GENERATED_QUESTIONS } from './questionsGenerated';

/** The 60 hand-written questions. */
export const HAND_WRITTEN_QUESTIONS: Question[] = [
  // =========================================================================
  // TIER 1: VERY_EASY (קל מאוד) - 20 Questions (4 per topic)
  // =========================================================================

  // --- VERY_EASY: ARITHMETIC ---
  {
    id: 've_arith_1',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.ARITHMETIC,
    prompt: 'מהי התוצאה של התרגיל $18 + 6 \\cdot 3 - 4$?',
    options: ['$68$', '$32$', '$28$', '$36$'],
    correctIndex: 1,
    explanationSteps: [
      'לפי סדר פעולות חשבון, מבצעים תחילה את פעולת הכפל: $6 \\cdot 3 = 18$.',
      'כעת מציבים חזרה בתרגיל: $18 + 18 - 4$.',
      'מחשבים משמאל לימין: $36 - 4 = 32$.',
    ],
    formulaHint: 'כפל וחילוק קודמים לחיבור וחיסור.',
  },
  {
    id: 've_arith_2',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.ARITHMETIC,
    prompt: 'מהו הערך של $\\frac{3}{4} + \\frac{1}{2}$?',
    options: ['$\\frac{4}{6}$', '$\\frac{5}{4}$', '$\\frac{4}{4}$', '$\\frac{3}{8}$'],
    correctIndex: 1,
    explanationSteps: [
      'כדי לחבר שברים יש למצוא מכנה משותף. המכנה המשותף ל־$4$ ול־$2$ הוא $4$.',
      'מרחיבים את השבר השני פי $2$: $\\frac{1}{2} = \\frac{2}{4}$.',
      'מחברים את המונים: $\\frac{3}{4} + \\frac{2}{4} = \\frac{5}{4}$.',
    ],
    formulaHint: 'בחיבור שברים יש להביא תחילה למכנה משותף.',
  },
  {
    id: 've_arith_3',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.ARITHMETIC,
    prompt: 'כמה הם $25\\%$ מתוך $80$?',
    options: ['$15$', '$25$', '$20$', '$40$'],
    correctIndex: 2,
    explanationSteps: [
      '$25\\%$ שווים לרבע ($\\frac{1}{4}$).',
      'מחלקים את $80$ ב־$4$: $\\frac{80}{4} = 20$.',
    ],
    formulaHint: '$25\\% = \\frac{25}{100} = \\frac{1}{4}$.',
  },
  {
    id: 've_arith_4',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.ARITHMETIC,
    prompt: 'מהי התוצאה של $4.5 + 2.75 - 1.25$?',
    options: ['$6$', '$5.5$', '$6.5$', '$5$'],
    correctIndex: 0,
    explanationSteps: [
      'נוח לחשב תחילה את החיסור בין המספרים העשרוניים: $2.75 - 1.25 = 1.5$.',
      'כעת מוסיפים את התוצאה ל־$4.5$: $4.5 + 1.5 = 6$.',
    ],
  },

  // --- VERY_EASY: ALGEBRA ---
  {
    id: 've_alg_1',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.ALGEBRA,
    prompt: 'פתרו את המשוואה: $x + 14 = 31$',
    options: ['$x = 17$', '$x = 45$', '$x = 19$', '$x = 16$'],
    correctIndex: 0,
    explanationSteps: [
      'כדי לבודד את $x$, מחסירים $14$ משני אגפי המשוואה.',
      '$x = 31 - 14 = 17$.',
    ],
    formulaHint: 'מעבירים מספרים לאגף הנגדי תוך שינוי סימן.',
  },
  {
    id: 've_alg_2',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.ALGEBRA,
    prompt: 'מהו הערך של $\\sqrt{64} + 3^2$?',
    options: ['$14$', '$17$', '$15$', '$19$'],
    correctIndex: 1,
    explanationSteps: [
      'מחשבים את השורש הריבועי: $\\sqrt{64} = 8$ (כי $8 \\cdot 8 = 64$).',
      'מחשבים את החזקה: $3^2 = 9$.',
      'מחברים את התוצאות: $8 + 9 = 17$.',
    ],
  },
  {
    id: 've_alg_3',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.ALGEBRA,
    prompt: 'כנסו איברים דומים בביטוי: $5a + 3b - 2a + 4b$',
    options: ['$7a + 7b$', '$3a + 7b$', '$3a + b$', '$10ab$'],
    correctIndex: 1,
    explanationSteps: [
      'מקבצים את האיברים עם המשתנה $a$: $5a - 2a = 3a$.',
      'מקבצים את האיברים עם המשתנה $b$: $3b + 4b = 7b$.',
      'הביטוי המצומצם הוא $3a + 7b$.',
    ],
  },
  {
    id: 've_alg_4',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.ALGEBRA,
    prompt: 'אם $y = 4$, מהו הערך של הביטוי $3y - 5$?',
    options: ['$7$', '$17$', '$12$', '$2$'],
    correctIndex: 0,
    explanationSteps: [
      'מציבים $y = 4$ במקום המשתנה: $3 \\cdot 4 - 5$.',
      'מחשבים את הכפל תחילה: $12 - 5 = 7$.',
    ],
  },

  // --- VERY_EASY: WORD_PROBLEMS ---
  {
    id: 've_word_1',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.WORD_PROBLEMS,
    prompt: 'מחיר חולצה הוא $80$ ש"ח. בחנות יש הנחה של $10\\%$. מהו המחיר לאחר ההנחה?',
    options: ['$70$ ש"ח', '$72$ ש"ח', '$68$ ש"ח', '$88$ ש"ח'],
    correctIndex: 1,
    explanationSteps: [
      'מחשבים $10\\%$ מתוך $80$ ש"ח: $\\frac{80 \\cdot 10}{100} = 8$ ש"ח.',
      'מחסירים את ההנחה מהמחיר המקורי: $80 - 8 = 72$ ש"ח.',
    ],
    formulaHint: 'הנחה של $10\\%$ משאירה $90\\%$ מהמחיר.',
  },
  {
    id: 've_word_2',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.WORD_PROBLEMS,
    prompt: 'מכונית נוסעת במהירות קבועה של $70$ קמ"ש. איזה מרחק תעבור ב־$3$ שעות?',
    options: ['$210$ ק"מ', '$140$ ק"מ', '$23.3$ ק"מ', '$240$ ק"מ'],
    correctIndex: 0,
    explanationSteps: [
      'משתמשים בנוסחת התנועה: דרך שווה למהירות כפול זמן ($S = v \\cdot t$).',
      'מציבים את הנתונים: $70 \\cdot 3 = 210$ ק"מ.',
    ],
    formulaHint: '$S = v \\cdot t$',
  },
  {
    id: 've_word_3',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.WORD_PROBLEMS,
    prompt: 'הציונים של נועם בשלושה מבחנים הם $80$, $90$ ו־$100$. מהו הממוצע של נועם?',
    options: ['$85$', '$95$', '$90$', '$88$'],
    correctIndex: 2,
    explanationSteps: [
      'סוכמים את כל הציונים: $80 + 90 + 100 = 270$.',
      'מחלקים במספר המבחנים ($3$): $\\frac{270}{3} = 90$.',
    ],
    formulaHint: 'ממוצע = סכום הערכים חלקי מספר הערכים.',
  },
  {
    id: 've_word_4',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.WORD_PROBLEMS,
    prompt: 'דני קנה $4$ מחברות במחיר של $6$ ש"ח למחברת, ושילם בשטר של $50$ ש"ח. כמה עודף קיבל?',
    options: ['$24$ ש"ח', '$26$ ש"ח', '$36$ ש"ח', '$22$ ש"ח'],
    correctIndex: 1,
    explanationSteps: [
      'מחשבים את עלות המחברות: $4 \\cdot 6 = 24$ ש"ח.',
      'מחסירים מהשטר שניתן: $50 - 24 = 26$ ש"ח.',
    ],
  },

  // --- VERY_EASY: GEOMETRY ---
  {
    id: 've_geo_1',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.GEOMETRY,
    prompt: 'מהו השטח של מלבן שאורך צלעותיו הוא $8$ ס"מ ו־$5$ ס"מ?',
    options: ['$26$ סמ"ר', '$40$ סמ"ר', '$13$ סמ"ר', '$20$ סמ"ר'],
    correctIndex: 1,
    explanationSteps: [
      'שטח מלבן שווה למכפלת האורך ברוחב: $S = a \\cdot b$.',
      'מציבים: $8 \\cdot 5 = 40$ סמ"ר.',
    ],
    formulaHint: 'שטח מלבן = אורך $\\times$ רוחב.',
    diagram: {
      type: 'rectangle',
      width: '8 ס"מ',
      height: '5 ס"מ',
    },
  },
  {
    id: 've_geo_2',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.GEOMETRY,
    prompt: 'במשולש שתי זוויות הן $50^\\circ$ ו־$60^\\circ$. מהו גודלה של הזווית השלישית?',
    options: ['$80^\\circ$', '$60^\\circ$', '$70^\\circ$', '$110^\\circ$'],
    correctIndex: 2,
    explanationSteps: [
      'סכום הזוויות בכל משולש הוא $180^\\circ$.',
      'מחברים את שתי הזוויות הנתונות: $50^\\circ + 60^\\circ = 110^\\circ$.',
      'מחסירים מ־$180^\\circ$: $180^\\circ - 110^\\circ = 70^\\circ$.',
    ],
    formulaHint: 'סכום זוויות במשולש הוא $180^\\circ$.',
  },
  {
    id: 've_geo_3',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.GEOMETRY,
    prompt: 'היקפו של ריבוע הוא $36$ ס"מ. מהו אורך צלע הריבוע?',
    options: ['$6$ ס"מ', '$9$ ס"מ', '$12$ ס"מ', '$18$ ס"מ'],
    correctIndex: 1,
    explanationSteps: [
      'לריבוע יש $4$ צלעות שוות.',
      'מחלקים את ההיקף ב־$4$: $\\frac{36}{4} = 9$ ס"מ.',
    ],
  },
  {
    id: 've_geo_4',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.GEOMETRY,
    prompt: 'מהו שטח משולש שבסיסו $10$ ס"מ והגובה לבסיס הוא $6$ ס"מ?',
    options: ['$60$ סמ"ר', '$16$ סמ"ר', '$30$ סמ"ר', '$15$ סמ"ר'],
    correctIndex: 2,
    explanationSteps: [
      'שטח משולש מחושב לפי הנוסחה $S = \\frac{a \\cdot h}{2}$.',
      'מציבים את הנתונים: $\\frac{10 \\cdot 6}{2} = \\frac{60}{2} = 30$ סמ"ר.',
    ],
    formulaHint: '$S = \\frac{\\text{בסיס} \\times \\text{גובה}}{2}$',
  },

  // --- VERY_EASY: DATA_SEQUENCES ---
  {
    id: 've_data_1',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.DATA_SEQUENCES,
    prompt: 'מהו המספר הבא בסדרה: $4, 9, 14, 19, \\dots$?',
    options: ['$23$', '$24$', '$25$', '$26$'],
    correctIndex: 1,
    explanationSteps: [
      'בודקים את ההפרש בין איברים סמוכים: $9 - 4 = 5$, וכן $14 - 9 = 5$.',
      'זו סדרה חשבונית שהפרשה $5$.',
      'מוסיפים $5$ לאיבר האחרון: $19 + 5 = 24$.',
    ],
  },
  {
    id: 've_data_2',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.DATA_SEQUENCES,
    prompt: 'בטבלה מוצג מספר הספרים שקראו תלמידים בחודש. כמה תלמידים קראו $3$ ספרים ומעלה?',
    options: ['$12$', '$8$', '$14$', '$6$'],
    correctIndex: 0,
    explanationSteps: [
      'מאתרים בטבלה את השורות של $3$ ספרים ושל $4$ ספרים.',
      'ב־$3$ ספרים יש $8$ תלמידים, וב־$4$ ספרים יש $4$ תלמידים.',
      'מחברים: $8 + 4 = 12$ תלמידים.',
    ],
    diagram: {
      type: 'data_table',
      title: 'קריאת ספרים חודשית',
      headers: ['מספר ספרים', 'מספר תלמידים'],
      rows: [
        ['1', '5'],
        ['2', '9'],
        ['3', '8'],
        ['4', '4'],
      ],
    },
  },
  {
    id: 've_data_3',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.DATA_SEQUENCES,
    prompt: 'מהו האיבר החסר בסדרה: $2, 4, 8, \\_\\_, 32$?',
    options: ['$12$', '$14$', '$16$', '$20$'],
    correctIndex: 2,
    explanationSteps: [
      'כל איבר בסדרה גדול פי $2$ מהאיבר שלפניו ($2 \\cdot 2 = 4$, $4 \\cdot 2 = 8$).',
      'מכפילים את $8$ פי $2$: $8 \\cdot 2 = 16$.',
      'בדיקה: $16 \\cdot 2 = 32$, מתאים לסדרה.',
    ],
  },
  {
    id: 've_data_4',
    tier: DifficultyTier.VERY_EASY,
    topic: MathTopic.DATA_SEQUENCES,
    prompt: 'לפי הגרף שלפניכם, בכמה גדול מספר המבקרים ביום ג׳ ממספר המבקרים ביום א׳?',
    options: ['$15$', '$20$', '$25$', '$30$'],
    correctIndex: 1,
    explanationSteps: [
      'קוראים מהגרף: ביום ג׳ היו $50$ מבקרים.',
      'ביום א׳ היו $30$ מבקרים.',
      'מחשבים את ההפרש: $50 - 30 = 20$.',
    ],
    diagram: {
      type: 'bar_chart',
      title: 'מבקרים בספרייה לפי יום',
      yAxisLabel: 'מבקרים',
      bars: [
        { label: 'יום א׳', value: 30 },
        { label: 'יום ב׳', value: 45 },
        { label: 'יום ג׳', value: 50 },
        { label: 'יום ד׳', value: 35 },
      ],
    },
  },

  // =========================================================================
  // TIER 2: EASY (קל) - 20 Questions (4 per topic)
  // =========================================================================

  // --- EASY: ARITHMETIC ---
  {
    id: 'ea_arith_1',
    tier: DifficultyTier.EASY,
    topic: MathTopic.ARITHMETIC,
    prompt: 'חשבו את התרגיל: $\\frac{2}{3} \\cdot \\frac{9}{4} - \\frac{1}{2}$',
    options: ['$1$', '$\\frac{1}{2}$', '$\\frac{3}{2}$', '$2$'],
    correctIndex: 0,
    explanationSteps: [
      'מבצעים קודם את הכפל בין השברים ומצמצמים: $\\frac{2}{3} \\cdot \\frac{9}{4} = \\frac{18}{12} = \\frac{3}{2}$.',
      'כעת מחסירים $\\frac{1}{2}$: $\\frac{3}{2} - \\frac{1}{2} = \\frac{2}{2} = 1$.',
    ],
  },
  {
    id: 'ea_arith_2',
    tier: DifficultyTier.EASY,
    topic: MathTopic.ARITHMETIC,
    prompt: 'מחיר מוצר עלה מ־$200$ ש"ח ל־$250$ ש"ח. בכמה אחוזים עלה המחיר?',
    options: ['$20\\%$', '$25\\%$', '$50\\%$', '$15\\%$'],
    correctIndex: 1,
    explanationSteps: [
      'מחשבים את גובה ההתייקרות: $250 - 200 = 50$ ש"ח.',
      'מחלקים במחיר המקורי ($200$) וכופלים ב־$100\\%$: $\\frac{50}{200} \\cdot 100\\% = \\frac{1}{4} \\cdot 100\\% = 25\\%$.',
    ],
    formulaHint: 'אחוז שינוי = $\\frac{\\text{שינוי}}{\\text{ערך מקורי}} \\times 100\\%$.',
  },
  {
    id: 'ea_arith_3',
    tier: DifficultyTier.EASY,
    topic: MathTopic.ARITHMETIC,
    prompt: 'חשבו: $(-3)^2 - (-2)^3$',
    options: ['$1$', '$17$', '$-1$', '$-17$'],
    correctIndex: 1,
    explanationSteps: [
      'חזקה זוגית של מספר שלילי היא חיובית: $(-3)^2 = (-3)\\cdot(-3) = 9$.',
      'חזקה אי-זוגית של מספר שלילי היא שלילית: $(-2)^3 = -8$.',
      'מחסירים מספר שלילי (הופך לחיבור): $9 - (-8) = 9 + 8 = 17$.',
    ],
  },
  {
    id: 'ea_arith_4',
    tier: DifficultyTier.EASY,
    topic: MathTopic.ARITHMETIC,
    prompt: 'היחס בין מספר הבנים למספר הבנות בכיתה הוא $3:5$. אם יש בכיתה $15$ בנים, כמה תלמידים יש בכיתה בסך הכול?',
    options: ['$25$', '$40$', '$35$', '$30$'],
    correctIndex: 1,
    explanationSteps: [
      'היחס לבנים הוא $3$ חלקים, והם שווים ל־$15$ בנים. מכאן שכל חלק ביחס שווה ל־$\\frac{15}{3} = 5$ תלמידים.',
      'מספר הבנות הוא $5$ חלקים: $5 \\cdot 5 = 25$ בנות.',
      'סך כל התלמידים בכיתה: $15 + 25 = 40$.',
    ],
  },

  // --- EASY: ALGEBRA ---
  {
    id: 'ea_alg_1',
    tier: DifficultyTier.EASY,
    topic: MathTopic.ALGEBRA,
    prompt: 'פתרו את המשוואה: $3(x - 2) = 2x + 5$',
    options: ['$x = 11$', '$x = 7$', '$x = 1$', '$x = -1$'],
    correctIndex: 0,
    explanationSteps: [
      'פותחים סוגריים באגף שמאל: $3x - 6 = 2x + 5$.',
      'מעבירים $2x$ שמאלה ו־$-6$ ימינה: $3x - 2x = 5 + 6$.',
      'מקבלים: $x = 11$.',
    ],
  },
  {
    id: 'ea_alg_2',
    tier: DifficultyTier.EASY,
    topic: MathTopic.ALGEBRA,
    prompt: 'פשטו את הביטוי: $\\frac{x^5 \\cdot x^3}{x^2}$ (עבור $x \\ne 0$)',
    options: ['$x^4$', '$x^6$', '$x^{10}$', '$x^7$'],
    correctIndex: 1,
    explanationSteps: [
      'בכפל חזקות עם בסיס זהה מחברים מעריכים: $x^5 \\cdot x^3 = x^{5+3} = x^8$.',
      'בחילוק חזקות עם בסיס זהה מחסירים מעריכים: $\\frac{x^8}{x^2} = x^{8-2} = x^6$.',
    ],
    formulaHint: '$a^m \\cdot a^n = a^{m+n}$, $\\frac{a^m}{a^n} = a^{m-n}$',
  },
  {
    id: 'ea_alg_3',
    tier: DifficultyTier.EASY,
    topic: MathTopic.ALGEBRA,
    prompt: 'מהו פתרון האי-שוויון: $-2x + 6 < 14$?',
    options: ['$x < -4$', '$x > -4$', '$x > 4$', '$x < 4$'],
    correctIndex: 1,
    explanationSteps: [
      'מחסירים $6$ משני האגפים: $-2x < 8$.',
      'מחלקים ב־$-2$. חשוב לזכור: בחילוק במספר שלילי הופכים את כיוון האי-שוויון!',
      'מקבלים: $x > -4$.',
    ],
    formulaHint: 'כפל או חילוק של אי-שוויון במספר שלילי הופך את הסימן.',
  },
  {
    id: 'ea_alg_4',
    tier: DifficultyTier.EASY,
    topic: MathTopic.ALGEBRA,
    prompt: 'נתונה המשוואה $\\frac{x}{4} + 3 = 8$. מהו ערכו של $x$?',
    options: ['$20$', '$12$', '$44$', '$5$'],
    correctIndex: 0,
    explanationSteps: [
      'מעבירים את $3$ לאגף ימין: $\\frac{x}{4} = 8 - 3 = 5$.',
      'כופלים את שני האגפים ב־$4$: $x = 5 \\cdot 4 = 20$.',
    ],
  },

  // --- EASY: WORD_PROBLEMS ---
  {
    id: 'ea_word_1',
    tier: DifficultyTier.EASY,
    topic: MathTopic.WORD_PROBLEMS,
    prompt: 'גילה של יעל גדול פי $3$ מגילו של אחיה תום. בעוד $4$ שנים יהיה סכום גיליהם $32$. בן כמה תום כיום?',
    options: ['$6$', '$8$', '$18$', '$10$'],
    correctIndex: 0,
    explanationSteps: [
      'נסמן את גיל תום כיום ב־$x$. גילה של יעל כיום הוא $3x$.',
      'בעוד $4$ שנים: גיל תום יהיה $x + 4$, וגיל יעל יהיה $3x + 4$.',
      'בונים משוואה לסכום הגילים: $(x + 4) + (3x + 4) = 32 \\Rightarrow 4x + 8 = 32$.',
      'פותרים: $4x = 24 \\Rightarrow x = 6$. תום בן $6$ כיום.',
    ],
  },
  {
    id: 'ea_word_2',
    tier: DifficultyTier.EASY,
    topic: MathTopic.WORD_PROBLEMS,
    prompt: 'רוכב אופניים עבר מרחק של $54$ ק"מ ב־$2$ שעות ו־$15$ דקות. מהי מהירותו הממוצעת?',
    options: ['$24$ קמ"ש', '$27$ קמ"ש', '$22$ קמ"ש', '$25$ קמ"ש'],
    correctIndex: 0,
    explanationSteps: [
      'ממירים את הזמן לשעות: $15$ דקות הן רבע שעה ($0.25$), לכן הזמן הוא $2.25$ שעות (או $\\frac{9}{4}$ שעות).',
      'מהירות שווה לדרך חלקי זמן: $v = \\frac{54}{\\frac{9}{4}} = 54 \\cdot \\frac{4}{9} = 6 \\cdot 4 = 24$ קמ"ש.',
    ],
    formulaHint: '$v = \\frac{S}{t}$, יש להמיר דקות לשעות ($15\\text{ דק׳} = \\frac{1}{4}\\text{ שעה}$).',
  },
  {
    id: 'ea_word_3',
    tier: DifficultyTier.EASY,
    topic: MathTopic.WORD_PROBLEMS,
    prompt: 'בכד יש $5$ כדורים אדומים, $3$ כדורים כחולים ו־$2$ כדורים ירוקים. שולפים כדור באקראי. מהי ההסתברות שהכדור אינו אדום?',
    options: ['$\\frac{1}{2}$', '$\\frac{3}{10}$', '$\\frac{2}{5}$', '$\\frac{3}{5}$'],
    correctIndex: 0,
    explanationSteps: [
      'סך הכדורים בכד: $5 + 3 + 2 = 10$.',
      'מספר הכדורים שאינם אדומים (כחולים + ירוקים): $3 + 2 = 5$.',
      'ההסתברות היא $\\frac{5}{10} = \\frac{1}{2}$.',
    ],
  },
  {
    id: 'ea_word_4',
    tier: DifficultyTier.EASY,
    topic: MathTopic.WORD_PROBLEMS,
    prompt: 'בחנות אלקטרוניקה נמכר רמקול ב־$340$ ש"ח לאחר הנחה של $15\\%$. מה היה המחיר המקורי של הרמקול?',
    options: ['$391$ ש"ח', '$400$ ש"ח', '$385$ ש"ח', '$420$ ש"ח'],
    correctIndex: 1,
    explanationSteps: [
      'לאחר הנחה של $15\\%$, המחיר ששולם מהווה $85\\%$ מהמחיר המקורי ($100\\% - 15\\%$).',
      'נסמן את המחיר המקורי ב־$x$: $0.85x = 340$.',
      'מחלקים: $x = \\frac{340}{0.85} = \\frac{34000}{85} = 400$ ש"ח.',
    ],
  },

  // --- EASY: GEOMETRY ---
  {
    id: 'ea_geo_1',
    tier: DifficultyTier.EASY,
    topic: MathTopic.GEOMETRY,
    prompt: 'במשולש ישר-זווית אורכי הניצבים הם $9$ ס"מ ו־$12$ ס"מ. מהו אורך היתר?',
    options: ['$14$ ס"מ', '$15$ ס"מ', '$16$ ס"מ', '$21$ ס"מ'],
    correctIndex: 1,
    explanationSteps: [
      'לפי משפט פיתגורס: $a^2 + b^2 = c^2$.',
      'מציבים: $9^2 + 12^2 = 81 + 144 = 225$.',
      'מוציאים שורש: $c = \\sqrt{225} = 15$ ס"מ.',
    ],
    formulaHint: '$a^2 + b^2 = c^2$ (שימו לב לשלשה הפיתגורית $3\\text{-}4\\text{-}5$ כפול $3$).',
    diagram: {
      type: 'right_triangle',
      legA: '9 ס"מ',
      legB: '12 ס"מ',
      hypotenuse: '?',
    },
  },
  {
    id: 'ea_geo_2',
    tier: DifficultyTier.EASY,
    topic: MathTopic.GEOMETRY,
    prompt: 'רדיוס של מעגל הוא $5$ ס"מ. מהו שטח המעגל (השאירו את $\\pi$ בתשובה)?',
    options: ['$10\\pi$ סמ"ר', '$25\\pi$ סמ"ר', '$5\\pi$ סמ"ר', '$50\\pi$ סמ"ר'],
    correctIndex: 1,
    explanationSteps: [
      'נוסחת שטח המעגל היא $S = \\pi r^2$.',
      'מציבים $r = 5$: $S = \\pi \\cdot 5^2 = 25\\pi$ סמ"ר.',
    ],
    formulaHint: '$S = \\pi r^2$',
    diagram: {
      type: 'circle',
      radius: '5 ס"מ',
    },
  },
  {
    id: 'ea_geo_3',
    tier: DifficultyTier.EASY,
    topic: MathTopic.GEOMETRY,
    prompt: 'במשולש שווה-שוקיים זווית הראש היא $40^\\circ$. מהו גודלה של כל אחת מזוויות הבסיס?',
    options: ['$70^\\circ$', '$140^\\circ$', '$80^\\circ$', '$65^\\circ$'],
    correctIndex: 0,
    explanationSteps: [
      'במשולש שווה-שוקיים זוויות הבסיס שוות זו לזו.',
      'סכום זוויות הבסיס הוא $180^\\circ - 40^\\circ = 140^\\circ$.',
      'מחלקים ב־$2$: $\\frac{140^\\circ}{2} = 70^\\circ$.',
    ],
    diagram: {
      type: 'isosceles_triangle',
      base: 'בסיס',
      side: 'שוק',
      topAngle: '40°',
      baseAngle: '?',
    },
  },
  {
    id: 'ea_geo_4',
    tier: DifficultyTier.EASY,
    topic: MathTopic.GEOMETRY,
    prompt: 'בתיבה אורכי המקצועות הם $4$ ס"מ, $5$ ס"מ ו־$6$ ס"מ. מהו נפח התיבה?',
    options: ['$15$ סמ"ק', '$120$ סמ"ק', '$60$ סמ"ק', '$148$ סמ"ק'],
    correctIndex: 1,
    explanationSteps: [
      'נפח תיבה הוא מכפלת שלושת ממדיה: $V = a \\cdot b \\cdot c$.',
      'מציבים: $4 \\cdot 5 \\cdot 6 = 20 \\cdot 6 = 120$ סמ"ק.',
    ],
    formulaHint: '$V = a \\cdot b \\cdot c$',
  },

  // --- EASY: DATA_SEQUENCES ---
  {
    id: 'ea_data_1',
    tier: DifficultyTier.EASY,
    topic: MathTopic.DATA_SEQUENCES,
    prompt: 'בסדרה חשבונית האיבר הראשון הוא $7$ וההפרש הוא $4$. מהו האיבר העשירי ($a_{10}$)?',
    options: ['$47$', '$43$', '$40$', '$39$'],
    correctIndex: 1,
    explanationSteps: [
      'משתמשים בנוסחת האיבר הכללי: $a_n = a_1 + (n - 1) \\cdot d$.',
      'מציבים $a_1 = 7$, $d = 4$, $n = 10$: $a_{10} = 7 + (10 - 1) \\cdot 4$.',
      'מחשבים: $7 + 9 \\cdot 4 = 7 + 36 = 43$.',
    ],
    formulaHint: '$a_n = a_1 + (n - 1) \\cdot d$',
  },
  {
    id: 'ea_data_2',
    tier: DifficultyTier.EASY,
    topic: MathTopic.DATA_SEQUENCES,
    prompt: 'בטבלה שלפניכם מופיע מספר השעות השבועי של שימוש בספורט. מהו הממוצע השבועי של התלמידים בטבלה?',
    options: ['$3.2$', '$3.5$', '$3.0$', '$2.8$'],
    correctIndex: 0,
    explanationSteps: [
      'מחשבים את סכום כל השעות: $(2 \\cdot 4) + (3 \\cdot 3) + (4 \\cdot 2) + (7 \\cdot 1) = 8 + 9 + 8 + 7 = 32$.',
      'מספר התלמידים הכולל הוא $4 + 3 + 2 + 1 = 10$.',
      'הממוצע הוא $\\frac{32}{10} = 3.2$ שעות.',
    ],
    diagram: {
      type: 'data_table',
      title: 'שעות ספורט בשבוע',
      headers: ['שעות בשבוע', 'מספר תלמידים'],
      rows: [
        ['2', '4'],
        ['3', '3'],
        ['4', '2'],
        ['7', '1'],
      ],
    },
  },
  {
    id: 'ea_data_3',
    tier: DifficultyTier.EASY,
    topic: MathTopic.DATA_SEQUENCES,
    prompt: 'מהו האיבר הבא בסדרה: $1, 4, 9, 16, 25, \\dots$?',
    options: ['$30$', '$35$', '$36$', '$49$'],
    correctIndex: 2,
    explanationSteps: [
      'מזהים שהאיברים הם ריבועי המספרים הטבעיים: $1^2, 2^2, 3^2, 4^2, 5^2$.',
      'האיבר השישי הוא $6^2 = 36$.',
    ],
  },
  {
    id: 'ea_data_4',
    tier: DifficultyTier.EASY,
    topic: MathTopic.DATA_SEQUENCES,
    prompt: 'מתוך הגרף, איזה אחוז מסך המכירות של $4$ החודשים התבצע בחודש מרץ?',
    options: ['$25\\%$', '$30\\%$', '$20\\%$', '$35\\%$'],
    correctIndex: 1,
    explanationSteps: [
      'סוכמים את המכירות בכל החודשים: $40 + 50 + 60 + 50 = 200$.',
      'המכירות בחודש מרץ הן $60$.',
      'מחשבים אחוז: $\\frac{60}{200} \\cdot 100\\% = 30\\%$.',
    ],
    diagram: {
      type: 'bar_chart',
      title: 'מכירות רבעוניות (יחידות)',
      yAxisLabel: 'יחידות',
      bars: [
        { label: 'ינואר', value: 40 },
        { label: 'פברואר', value: 50 },
        { label: 'מרץ', value: 60 },
        { label: 'אפריל', value: 50 },
      ],
    },
  },

  // =========================================================================
  // TIER 3: MEIMAD (רמת מבחן מימ"ד) - 20 Questions (4 per topic)
  // =========================================================================

  // --- MEIMAD: ARITHMETIC ---
  {
    id: 'me_arith_1',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.ARITHMETIC,
    prompt: 'מחירו של מחשב נייד עלה ב־$20\\%$ ולאחר מכן ירד ב־$20\\%$. כיצד השתנה המחיר הסופי ביחס למחיר המקורי?',
    options: ['לא השתנה כלל', 'ירד ב־$4\\%$', 'עלה ב־$4\\%$', 'ירד ב־$2\\%$'],
    correctIndex: 1,
    explanationSteps: [
      'נציב מחיר התחלתי נוח של $100$ ש"ח.',
      'לאחר עלייה של $20\\%$: $100 \\cdot 1.20 = 120$ ש"ח.',
      'כעת הירידה של $20\\%$ מחושבת מתוך $120$: $120 \\cdot 0.80 = 96$ ש"ח.',
      'המחיר הסופי הוא $96$ ש"ח לעומת $100$ ש"ח בהתחלה — כלומר ירד ב־$4\\%$.',
    ],
    formulaHint: 'כאשר מבצעים שני שינויי אחוזים רצופים, כופלים במקדמים: $1.2 \\cdot 0.8 = 0.96$.',
  },
  {
    id: 'me_arith_2',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.ARITHMETIC,
    prompt: 'שני שלישים מתוך סכום כסף מסוים שווים ל־$40\\%$ מתוך $300$ ש"ח. מהו סכום הכסף?',
    options: ['$120$ ש"ח', '$160$ ש"ח', '$180$ ש"ח', '$200$ ש"ח'],
    correctIndex: 2,
    explanationSteps: [
      'מחשבים תחילה $40\\%$ מתוך $300$: $0.40 \\cdot 300 = 120$ ש"ח.',
      'ידוע ש־$\\frac{2}{3}$ מהסכום שווים ל־$120$. לכן $\\frac{2}{3}x = 120$.',
      'כופלים ב־$\\frac{3}{2}$: $x = 120 \\cdot \\frac{3}{2} = 180$ ש"ח.',
    ],
  },
  {
    id: 'me_arith_3',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.ARITHMETIC,
    prompt: 'מהו הערך של $\\frac{2^{10} + 2^{10}}{2^9}$?',
    options: ['$2$', '$4$', '$8$', '$16$'],
    correctIndex: 1,
    explanationSteps: [
      'במונה מחברים פעמיים את אותו איבר: $2^{10} + 2^{10} = 2 \\cdot 2^{10} = 2^{11}$.',
      'מחלקים ב־$2^9$: $\\frac{2^{11}}{2^9} = 2^{11-9} = 2^2 = 4$.',
    ],
    formulaHint: '$a^n + a^n = 2 \\cdot a^n$',
  },
  {
    id: 'me_arith_4',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.ARITHMETIC,
    prompt: 'בתמיסה של $60$ ליטר מים ומלח, ריכוז המלח הוא $15\\%$. כמה ליטר מים טהורים יש להוסיף כדי שריכוז המלח ירד ל־$10\\%$?',
    options: ['$20$ ליטר', '$30$ ליטר', '$40$ ליטר', '$25$ ליטר'],
    correctIndex: 1,
    explanationSteps: [
      'מחשבים את כמות המלח הקבועה בתמיסה: $0.15 \\cdot 60 = 9$ ליטר מלח.',
      'לאחר הוספת $x$ ליטר מים, הנפח הכולל הוא $60 + x$, וכמות המלח נותרת $9$ ליטר.',
      'דורשים ש־$9$ יהווה $10\\%$ מהתמיסה החדשה: $\\frac{9}{60 + x} = 0.10$.',
      'פותרים: $60 + x = 90 \\Rightarrow x = 30$ ליטר.',
    ],
  },

  // --- MEIMAD: ALGEBRA ---
  {
    id: 'me_alg_1',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.ALGEBRA,
    prompt: 'נתון כי $x - y = 5$ וכן $x^2 - y^2 = 45$. מהו ערכו של $x + y$?',
    options: ['$9$', '$8$', '$40$', '$5$'],
    correctIndex: 0,
    explanationSteps: [
      'משתמשים בנוסחת הפרש ריבועים: $x^2 - y^2 = (x - y)(x + y)$.',
      'מציבים את הנתונים: $45 = 5 \\cdot (x + y)$.',
      'מחלקים ב־$5$: $x + y = \\frac{45}{5} = 9$.',
    ],
    formulaHint: '$a^2 - b^2 = (a - b)(a + b)$',
  },
  {
    id: 'me_alg_2',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.ALGEBRA,
    prompt: 'פתרו את מערכת המשוואות: $2x + 3y = 19$ ו־$x - y = 2$. מהו ערכו של $x$?',
    options: ['$3$', '$5$', '$4$', '$7$'],
    correctIndex: 1,
    explanationSteps: [
      'מהמשוואה השנייה מבודדים את $x$: $x = y + 2$.',
      'מציבים במשוואה הראשונה: $2(y + 2) + 3y = 19 \\Rightarrow 2y + 4 + 3y = 19$.',
      'מכנסים איברים: $5y = 15 \\Rightarrow y = 3$.',
      'מציבים חזרה: $x = 3 + 2 = 5$.',
    ],
  },
  {
    id: 'me_alg_3',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.ALGEBRA,
    prompt: 'עבור אילו ערכים של $x$ מתקיים השוויון $x^2 - 7x + 12 = 0$?',
    options: ['$x = -3, -4$', '$x = 3, 4$', '$x = 2, 6$', '$x = -2, 6$'],
    correctIndex: 1,
    explanationSteps: [
      'מפרקים לטרינום: מחפשים שני מספרים שמכפלתם $+12$ וסכומם $-7$.',
      'המספרים הם $-3$ ו־$-4$, ולכן: $(x - 3)(x - 4) = 0$.',
      'הפתרונות הם $x = 3$ ו־$x = 4$.',
    ],
  },
  {
    id: 'me_alg_4',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.ALGEBRA,
    prompt: 'פשטו את הביטוי: $\\sqrt{50} + \\sqrt{18} - \\sqrt{8}$',
    options: ['$6\\sqrt{2}$', '$8\\sqrt{2}$', '$\\sqrt{60}$', '$4\\sqrt{2}$'],
    correctIndex: 0,
    explanationSteps: [
      'מפרקים כל שורש לגורם ריבועי: $\\sqrt{50} = \\sqrt{25 \\cdot 2} = 5\\sqrt{2}$.',
      '$\\sqrt{18} = \\sqrt{9 \\cdot 2} = 3\\sqrt{2}$, וכן $\\sqrt{8} = \\sqrt{4 \\cdot 2} = 2\\sqrt{2}$.',
      'מחברים ומחסירים מקדמים: $5\\sqrt{2} + 3\\sqrt{2} - 2\\sqrt{2} = 6\\sqrt{2}$.',
    ],
  },

  // --- MEIMAD: WORD_PROBLEMS ---
  {
    id: 'me_word_1',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.WORD_PROBLEMS,
    prompt: 'שעה לאחר שיעל יצאה מנקודה $A$ לכיוון $B$ (מרחק $45$ ק"מ) במהירות $3$ קמ"ש, יצאה קרן מנקודה $B$ לכיוון $A$ במהירות $4$ קמ"ש. כמה קילומטרים הלכה קרן עד שנפגשו?',
    options: ['$24$ ק"מ', '$21$ ק"מ', '$22$ ק"מ', '$18$ ק"מ'],
    correctIndex: 0,
    explanationSteps: [
      'נסמן ב־$t$ את זמן ההליכה של קרן. יעל יצאה שעה קודם, לכן הלכה $t + 1$ שעות.',
      'סכום הדרכים של שתיהן עד למפגש שווה למרחק הכולל: $3(t + 1) + 4t = 45$.',
      'פותרים: $3t + 3 + 4t = 45 \\Rightarrow 7t = 42 \\Rightarrow t = 6$ שעות.',
      'הדרך שעברה קרן היא: $4 \\cdot 6 = 24$ ק"מ.',
    ],
    formulaHint: 'במפגש ממקומות מנוגדים: $\\text{דרך } 1 + \\text{דרך } 2 = \\text{מרחק כולל}$.',
  },
  {
    id: 'me_word_2',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.WORD_PROBLEMS,
    prompt: 'ברז א׳ ממלא בריכה לבדו ב־$6$ שעות, וברז ב׳ ממלא את אותה בריכה לבדו ב־$3$ שעות. כמה זמן ייקח לשני הברזים יחד למלא את הבריכה?',
    options: ['$4.5$ שעות', '$2$ שעות', '$1.5$ שעות', '$2.5$ שעות'],
    correctIndex: 1,
    explanationSteps: [
      'הספק ברז א׳ הוא $\\frac{1}{6}$ בריכה לשעה, והספק ברז ב׳ הוא $\\frac{1}{3}$ בריכה לשעה.',
      'מחברים את ההספקים לעבודה משותפת: $\\frac{1}{6} + \\frac{1}{3} = \\frac{1}{6} + \\frac{2}{6} = \\frac{3}{6} = \\frac{1}{2}$ בריכה לשעה.',
      'אם ממלאים חצי בריכה בשעה, מילוי שלם ייקח $2$ שעות.',
    ],
    formulaHint: '$P_{\\text{משותף}} = P_1 + P_2 = \\frac{1}{t_1} + \\frac{1}{t_2}$',
  },
  {
    id: 'me_word_3',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.WORD_PROBLEMS,
    prompt: 'הממוצע של $5$ מספרים הוא $18$. לאחר שמוסיפים מספר שישי, הממוצע עולה ל־$20$. מהו המספר השישי?',
    options: ['$28$', '$30$', '$22$', '$32$'],
    correctIndex: 1,
    explanationSteps: [
      'סכום $5$ המספרים הראשונים: $5 \\cdot 18 = 90$.',
      'סכום $6$ המספרים לאחר ההוספה: $6 \\cdot 20 = 120$.',
      'המספר השישי הוא ההפרש בין הסכומים: $120 - 90 = 30$.',
    ],
  },
  {
    id: 'me_word_4',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.WORD_PROBLEMS,
    prompt: 'בכיתה בת $30$ תלמידים, $18$ לומדים אנגלית מתקדמת, $15$ לומדים פיזיקה, ו־$5$ אינם לומדים אף אחד משני המקצועות. כמה תלמידים לומדים את שני המקצועות יחד?',
    options: ['$8$', '$5$', '$10$', '$3$'],
    correctIndex: 0,
    explanationSteps: [
      'מספר התלמידים שלומדים לפחות מקצוע אחד הוא $30 - 5 = 25$.',
      'מחברים את לומדי אנגלית ולומדי פיזיקה: $18 + 15 = 33$.',
      'העודף מייצג את החפיפה (לומדי שני המקצועות): $33 - 25 = 8$ תלמידים.',
    ],
    formulaHint: 'חפיפה = $A + B - \\text{לפחות אחד}$.',
  },

  // --- MEIMAD: GEOMETRY ---
  {
    id: 'me_geo_1',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.GEOMETRY,
    prompt: 'במשולש ישר-זווית אורך ניצב אחד הוא $6$ ס"מ ואורך היתר הוא $10$ ס"מ. מהו שטח המשולש?',
    options: ['$30$ סמ"ר', '$24$ סמ"ר', '$48$ סמ"ר', '$15$ סמ"ר'],
    correctIndex: 1,
    explanationSteps: [
      'נמצא את הניצב השני ($b$) באמצעות משפט פיתגורס: $6^2 + b^2 = 10^2$.',
      '$36 + b^2 = 100 \\Rightarrow b^2 = 64 \\Rightarrow b = 8$ ס"מ.',
      'שטח משולש ישר-זווית הוא מחצית מכפלת הניצבים: $S = \\frac{6 \\cdot 8}{2} = 24$ סמ"ר.',
    ],
    formulaHint: '$a^2 + b^2 = c^2$ וגם $S = \\frac{a \\cdot b}{2}$',
    diagram: {
      type: 'right_triangle',
      legA: '6 ס"מ',
      legB: '?',
      hypotenuse: '10 ס"מ',
    },
  },
  {
    id: 'me_geo_2',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.GEOMETRY,
    prompt: 'שטח של טרפז הוא $48$ סמ"ר. אורכי בסיסיו הם $6$ ס"מ ו־$10$ ס"מ. מהו גובה הטרפז?',
    options: ['$4$ ס"מ', '$6$ ס"מ', '$8$ ס"מ', '$3$ ס"מ'],
    correctIndex: 1,
    explanationSteps: [
      'נוסחת שטח טרפז: $S = \\frac{(a + b) \\cdot h}{2}$.',
      'מציבים את הנתונים: $48 = \\frac{(6 + 10) \\cdot h}{2} = \\frac{16h}{2} = 8h$.',
      'מחלקים ב־$8$: $h = \\frac{48}{8} = 6$ ס"מ.',
    ],
    formulaHint: '$S = \\frac{(a + b) \\cdot h}{2}$',
    diagram: {
      type: 'trapezoid',
      topBase: '6 ס"מ',
      bottomBase: '10 ס"מ',
      height: '?',
    },
  },
  {
    id: 'me_geo_3',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.GEOMETRY,
    prompt: 'אלכסון מלבן הוא $13$ ס"מ ואורך אחת מצלעותיו הוא $5$ ס"מ. מהו היקף המלבן?',
    options: ['$34$ ס"מ', '$36$ ס"מ', '$60$ ס"מ', '$30$ ס"מ'],
    correctIndex: 0,
    explanationSteps: [
      'האלכסון מחלק את המלבן לשני משולשים ישרי-זווית. לפי פיתגורס נמצא את הצלע השנייה: $5^2 + b^2 = 13^2$.',
      '$25 + b^2 = 169 \\Rightarrow b^2 = 144 \\Rightarrow b = 12$ ס"מ.',
      'היקף המלבן: $P = 2 \\cdot (5 + 12) = 2 \\cdot 17 = 34$ ס"מ.',
    ],
    diagram: {
      type: 'rectangle',
      width: '?',
      height: '5 ס"מ',
      diagonal: '13 ס"מ',
    },
  },
  {
    id: 'me_geo_4',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.GEOMETRY,
    prompt: 'אם מגדילים רדיוס של מעגל פי $3$, פי כמה גדל שטח המעגל?',
    options: ['פי $3$', 'פי $6$', 'פי $9$', 'פי $27$'],
    correctIndex: 2,
    explanationSteps: [
      'שטח מעגל הוא $S = \\pi r^2$.',
      'כאשר מחליפים את $r$ ב־$3r$, השטח החדש הוא $S_{\\text{חדש}} = \\pi (3r)^2 = 9\\pi r^2$.',
      'לכן השטח גדל פי $9$.',
    ],
  },

  // --- MEIMAD: DATA_SEQUENCES ---
  {
    id: 'me_data_1',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.DATA_SEQUENCES,
    prompt: 'בסדרה חשבונית $a_1 = 3$ ו־$a_5 = 19$. מהו סכום חמשת האיברים הראשונים ($S_5$)?',
    options: ['$50$', '$55$', '$60$', '$45$'],
    correctIndex: 1,
    explanationSteps: [
      'אפשר להשתמש ישירות בנוסחת סכום סדרה חשבונית: $S_n = \\frac{(a_1 + a_n) \\cdot n}{2}$.',
      'מציבים $a_1 = 3$, $a_5 = 19$, $n = 5$: $S_5 = \\frac{(3 + 19) \\cdot 5}{2}$.',
      'מחשבים: $\\frac{22 \\cdot 5}{2} = 11 \\cdot 5 = 55$.',
    ],
    formulaHint: '$S_n = \\frac{(a_1 + a_n) \\cdot n}{2}$',
  },
  {
    id: 'me_data_2',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.DATA_SEQUENCES,
    prompt: 'בטבלה מוצג ציון ממוצע לפי קבוצת לימוד. מהו הממוצע המשוקלל של כל $20$ הנבחנים יחד?',
    options: ['$81$', '$82$', '$83$', '$80$'],
    correctIndex: 1,
    explanationSteps: [
      'מחשבים את סכום הציונים בכל קבוצה: קבוצה א׳ $6 \\cdot 75 = 450$, קבוצה ב׳ $10 \\cdot 85 = 850$, קבוצה ג׳ $4 \\cdot 85 = 340$.',
      'סכום כל הציונים: $450 + 850 + 340 = 1640$.',
      'מחלקים במספר הנבחנים הכולל ($6 + 10 + 4 = 20$): $\\frac{1640}{20} = 82$.',
    ],
    diagram: {
      type: 'data_table',
      title: 'ציונים לפי קבוצת לימוד',
      headers: ['קבוצה', 'מספר תלמידים', 'ממוצע'],
      rows: [
        ['א׳', '6', '75'],
        ['ב׳', '10', '85'],
        ['ג׳', '4', '85'],
      ],
    },
  },
  {
    id: 'me_data_3',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.DATA_SEQUENCES,
    prompt: 'לפי הגרף, מהו אחוז הגידול בהוצאות בין שנת $2023$ לשנת $2025$?',
    options: ['$50\\%$', '$33.3\\%$', '$25\\%$', '$40\\%$'],
    correctIndex: 0,
    explanationSteps: [
      'קוראים מהגרף: ב־$2023$ ההוצאות היו $80$, וב־$2025$ הן היו $120$.',
      'ההפרש הוא $120 - 80 = 40$.',
      'מחלקים בערך של שנת הבסיס ($2023$): $\\frac{40}{80} \\cdot 100\\% = 50\\%$.',
    ],
    diagram: {
      type: 'bar_chart',
      title: 'הוצאות שנתיות (אלפי ש"ח)',
      yAxisLabel: 'אלפי ש"ח',
      bars: [
        { label: '2022', value: 60 },
        { label: '2023', value: 80 },
        { label: '2024', value: 100 },
        { label: '2025', value: 120 },
      ],
    },
  },
  {
    id: 'me_data_4',
    tier: DifficultyTier.MEIMAD,
    topic: MathTopic.DATA_SEQUENCES,
    prompt: 'בסדרה המוגדרת לפי החוקיות $a_{n+1} = 2a_n - 1$, נתון ש־$a_1 = 3$. מהו ערכו של $a_4$?',
    options: ['$15$', '$17$', '$13$', '$19$'],
    correctIndex: 1,
    explanationSteps: [
      'מחשבים שלב אחר שלב: $a_1 = 3$.',
      '$a_2 = 2 \\cdot 3 - 1 = 5$.',
      '$a_3 = 2 \\cdot 5 - 1 = 9$.',
      '$a_4 = 2 \\cdot 9 - 1 = 17$.',
    ],
  },
];

/** Hand-written questions plus the generated ones (see scripts/gen). */
export const QUESTION_BANK: Question[] = [...HAND_WRITTEN_QUESTIONS, ...GENERATED_QUESTIONS];
