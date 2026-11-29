import { DifficultyTier, MathTopic } from '../types/math';

export interface TierMeta {
  id: DifficultyTier;
  label: string;
  shortDesc: string;
  examContext: string;
}

export interface TopicMeta {
  id: MathTopic;
  label: string;
  shortLabel: string;
  description: string;
}

export const TIER_META: Record<DifficultyTier, TierMeta> = {
  [DifficultyTier.VERY_EASY]: {
    id: DifficultyTier.VERY_EASY,
    label: 'קל מאוד',
    shortDesc: 'יסודות החשבון, שברים פשוטים, אחוזים בסיסיים ומשוואות צעד אחד.',
    examContext: 'התחלה בטוחה ובניית ביטחון',
  },
  [DifficultyTier.EASY]: {
    id: DifficultyTier.EASY,
    label: 'קל',
    shortDesc: 'תרגול ביניים: שברים, משוואות דו-שלביות, יחס, שטחים ובעיות יומיומיות.',
    examContext: 'רמת ביניים לחיזוק שליטה',
  },
  [DifficultyTier.MEIMAD]: {
    id: DifficultyTier.MEIMAD,
    label: 'רמת מבחן מימ"ד',
    shortDesc: 'שאלות בחינה מלאות: תנועה, הספק, מערכות משוואות, פיתגורס והסקה מתרשים.',
    examContext: 'סימולציה נאמנה למבחן המיון למכינות',
  },
};

export const TOPIC_META: Record<MathTopic, TopicMeta> = {
  [MathTopic.ARITHMETIC]: {
    id: MathTopic.ARITHMETIC,
    label: 'מספרים, שברים ואחוזים',
    shortLabel: 'שברים ואחוזים',
    description: 'סדר פעולות, שברים פשוטים ועשרוניים, הנחות, התייקרויות ויחסים.',
  },
  [MathTopic.ALGEBRA]: {
    id: MathTopic.ALGEBRA,
    label: 'אלגברה, חזקות ומשוואות',
    shortLabel: 'אלגברה ומשוואות',
    description: 'חזקות ושורשים, כינוס איברים, נוסחאות כפל מקוצר, משוואות ואי-שוויונים.',
  },
  [MathTopic.WORD_PROBLEMS]: {
    id: MathTopic.WORD_PROBLEMS,
    label: 'בעיות מילוליות',
    shortLabel: 'בעיות מילוליות',
    description: 'בעיות תנועה, הספק, ממוצע, גילאים, קנייה ומכירה והסתברות בסיסית.',
  },
  [MathTopic.GEOMETRY]: {
    id: MathTopic.GEOMETRY,
    label: 'גאומטריה ומדידות',
    shortLabel: 'גאומטריה',
    description: 'זוויות, משולשים, משפט פיתגורס, מרובעים, מעגל ונפח תיבה.',
  },
  [MathTopic.DATA_SEQUENCES]: {
    id: MathTopic.DATA_SEQUENCES,
    label: 'סדרות והסקה מנתונים',
    shortLabel: 'סדרות ונתונים',
    description: 'סדרות חשבוניות וחוקיות, קריאת טבלאות וניתוח תרשימים.',
  },
};

export interface FormulaCategory {
  title: string;
  items: Array<{
    name: string;
    formula: string;
  }>;
}

export const MEIMAD_FORMULA_SHEET: FormulaCategory[] = [
  {
    title: 'אחוזים, יחס וממוצע',
    items: [
      { name: 'ערך האחוז', formula: '$\\text{חלק} = \\text{שלם} \\times \\frac{p}{100}$' },
      { name: 'אחוז שינוי', formula: '$\\frac{\\text{שינוי}}{\\text{ערך מקורי}} \\times 100\\%$' },
      { name: 'ממוצע חשבוני', formula: '$\\bar{x} = \\frac{\\text{סכום האיברים}}{\\text{מספר האיברים}}$' },
    ],
  },
  {
    title: 'אלגברה, חזקות וכפל מקוצר',
    items: [
      { name: 'כפל חזקות', formula: '$a^m \\cdot a^n = a^{m+n}$' },
      { name: 'חילוק חזקות', formula: '$\\frac{a^m}{a^n} = a^{m-n}$' },
      { name: 'חזקת חזקה', formula: '$(a^m)^n = a^{m \\cdot n}$' },
      { name: 'הפרש ריבועים', formula: '$a^2 - b^2 = (a - b)(a + b)$' },
      { name: 'ריבוע סכום והפרש', formula: '$(a \\pm b)^2 = a^2 \\pm 2ab + b^2$' },
    ],
  },
  {
    title: 'בעיות תנועה והספק',
    items: [
      { name: 'נוסחת התנועה', formula: '$\\text{דרך} = \\text{מהירות} \\times \\text{זמן} \\quad (S = v \\cdot t)$' },
      { name: 'נוסחת ההספק', formula: '$\\text{עבודה} = \\text{הספק} \\times \\text{זמן} \\quad (W = P \\cdot t)$' },
      { name: 'תנועה זה לקראת זה', formula: '$v_{\\text{משותף}} = v_1 + v_2$' },
    ],
  },
  {
    title: 'גאומטריה',
    items: [
      { name: 'משפט פיתגורס', formula: '$a^2 + b^2 = c^2$' },
      { name: 'שטח משולש', formula: '$S = \\frac{a \\cdot h}{2}$' },
      { name: 'שטח טרפז', formula: '$S = \\frac{(a + b) \\cdot h}{2}$' },
      { name: 'היקף ושטח מעגל', formula: '$P = 2\\pi r \\quad , \\quad S = \\pi r^2$' },
      { name: 'נפח תיבה', formula: '$V = a \\cdot b \\cdot c$' },
    ],
  },
  {
    title: 'סדרות חשבוניות',
    items: [
      { name: 'איבר כללי', formula: '$a_n = a_1 + (n - 1) \\cdot d$' },
      { name: 'סכום סדרה', formula: '$S_n = \\frac{(a_1 + a_n) \\cdot n}{2}$' },
    ],
  },
];
