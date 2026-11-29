import katex from 'katex';
import React, { useLayoutEffect, useRef } from 'react';

interface KaTeXExprProps {
  expr: string;
}

const KaTeXExpr: React.FC<KaTeXExprProps> = ({ expr }) => {
  const spanRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = spanRef.current;
    if (!el) return;
    try {
      katex.render(expr, el, {
        throwOnError: false,
        displayMode: false,
        strict: false,
      });
    } catch {
      el.textContent = expr;
    }
  }, [expr]);

  return (
    <span
      ref={spanRef}
      dir="ltr"
      className="math-ltr mx-0.5 align-baseline font-normal"
    />
  );
};

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Renders Hebrew RTL text containing inline `$...$` LaTeX math expressions.
 * Every math expression is isolated in an LTR KaTeX span (`unicode-bidi: isolate`)
 * so fractions, roots, exponents, negatives, and equations never reverse in RTL.
 */
export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const parts = text.split(/(\$[^$]+\$)/g);

  return (
    <span dir="rtl" className={className}>
      {parts.map((part, index) => {
        if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
          const latex = part.slice(1, -1);
          return <KaTeXExpr key={index} expr={latex} />;
        }
        return <React.Fragment key={index}>{part}</React.Fragment>;
      })}
    </span>
  );
};
