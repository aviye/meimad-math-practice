import React from 'react';
import { DiagramSpec } from '../types/math';

interface QuestionDiagramProps {
  diagram: DiagramSpec;
}

export const QuestionDiagram: React.FC<QuestionDiagramProps> = ({ diagram }) => {
  if (diagram.type === 'data_table') {
    return (
      <div className="my-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300">
          {diagram.title}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right border-collapse">
            <thead>
              <tr className="bg-slate-100/80 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200">
                {diagram.headers.map((h, i) => (
                  <th key={i} className="px-4 py-2.5 font-semibold border-b border-slate-200 dark:border-slate-700">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {diagram.rows.map((row, rIdx) => (
                <tr key={rIdx} className="text-slate-800 dark:text-slate-200">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-2 font-mono-num">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (diagram.type === 'bar_chart') {
    const maxVal = Math.max(...diagram.bars.map((b) => b.value), 1);
    const chartHeight = 140;
    return (
      <div className="my-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {diagram.title}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {diagram.yAxisLabel}
          </span>
        </div>
        <div className="flex items-end justify-around gap-3 pt-6 pb-2 border-b border-slate-300 dark:border-slate-700 h-44">
          {diagram.bars.map((bar, idx) => {
            const barH = Math.max(12, Math.round((bar.value / maxVal) * chartHeight));
            return (
              <div key={idx} className="flex flex-col items-center justify-end flex-1 max-w-[72px] h-full">
                <span className="text-xs font-mono-num font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  {bar.value}
                </span>
                <div
                  className="w-full max-w-[44px] rounded-t-md bg-sky-600 dark:bg-sky-500 transition-all"
                  style={{ height: `${barH}px` }}
                  aria-label={`${bar.label}: ${bar.value}`}
                />
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-around gap-3 pt-2">
          {diagram.bars.map((bar, idx) => (
            <span
              key={idx}
              className="flex-1 max-w-[72px] text-center text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              {bar.label}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="my-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 flex justify-center">
      {diagram.type === 'right_triangle' && (
        <svg viewBox="0 0 260 175" className="w-full max-w-[260px] h-auto text-slate-800 dark:text-slate-200" role="img" aria-label="משולש ישר-זווית">
          {/* Triangle */}
          <polygon
            points="45,25 45,140 205,140"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Right angle square */}
          <polyline
            points="45,124 61,124 61,140"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          {/* Labels */}
          <text x="24" y="88" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[13px] font-semibold">
            {diagram.legA}
          </text>
          <text x="125" y="162" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[13px] font-semibold">
            {diagram.legB}
          </text>
          <text x="142" y="74" textAnchor="start" className="fill-sky-700 dark:fill-sky-400 text-[13px] font-semibold">
            {diagram.hypotenuse}
          </text>
        </svg>
      )}

      {diagram.type === 'rectangle' && (
        <svg viewBox="0 0 280 165" className="w-full max-w-[280px] h-auto text-slate-800 dark:text-slate-200" role="img" aria-label="מלבן">
          <rect
            x="55"
            y="25"
            width="170"
            height="100"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            rx="2"
          />
          {diagram.diagonal && (
            <>
              <line
                x1="55"
                y1="125"
                x2="225"
                y2="25"
                stroke="#0284C7"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <text x="145" y="68" textAnchor="middle" className="fill-sky-700 dark:fill-sky-400 text-[13px] font-semibold">
                {diagram.diagonal}
              </text>
            </>
          )}
          <text x="140" y="148" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[13px] font-semibold">
            {diagram.width}
          </text>
          <text x="30" y="80" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[13px] font-semibold">
            {diagram.height}
          </text>
        </svg>
      )}

      {diagram.type === 'circle' && (
        <svg viewBox="0 0 220 170" className="w-full max-w-[220px] h-auto text-slate-800 dark:text-slate-200" role="img" aria-label="מעגל">
          <circle
            cx="110"
            cy="85"
            r="60"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <circle cx="110" cy="85" r="3" className="fill-sky-600 dark:fill-sky-400" />
          <line
            x1="110"
            y1="85"
            x2="170"
            y2="85"
            stroke="#0284C7"
            strokeWidth="2"
          />
          <text x="140" y="76" textAnchor="middle" className="fill-sky-700 dark:fill-sky-400 text-[13px] font-semibold">
            {diagram.radius ?? diagram.diameter}
          </text>
        </svg>
      )}

      {diagram.type === 'isosceles_triangle' && (
        <svg viewBox="0 0 240 175" className="w-full max-w-[240px] h-auto text-slate-800 dark:text-slate-200" role="img" aria-label="משולש שווה-שוקיים">
          <polygon
            points="120,22 45,142 195,142"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {diagram.topAngle && (
            <text x="120" y="54" textAnchor="middle" className="fill-sky-700 dark:fill-sky-400 text-[13px] font-semibold">
              {diagram.topAngle}
            </text>
          )}
          {diagram.baseAngle && (
            <text x="72" y="132" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[13px] font-semibold">
              {diagram.baseAngle}
            </text>
          )}
          <text x="120" y="162" textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[12px] font-medium">
            {diagram.base}
          </text>
        </svg>
      )}

      {diagram.type === 'trapezoid' && (
        <svg viewBox="0 0 270 170" className="w-full max-w-[270px] h-auto text-slate-800 dark:text-slate-200" role="img" aria-label="טרפז">
          <polygon
            points="85,35 185,35 225,130 45,130"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <line
            x1="95"
            y1="35"
            x2="95"
            y2="130"
            stroke="#0284C7"
            strokeWidth="1.75"
            strokeDasharray="4 4"
          />
          <text x="135" y="24" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[13px] font-semibold">
            {diagram.topBase}
          </text>
          <text x="135" y="152" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[13px] font-semibold">
            {diagram.bottomBase}
          </text>
          <text x="112" y="88" textAnchor="start" className="fill-sky-700 dark:fill-sky-400 text-[13px] font-semibold">
            {diagram.height}
          </text>
        </svg>
      )}
    </div>
  );
};
