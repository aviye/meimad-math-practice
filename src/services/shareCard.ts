import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { TIER_META } from '../data/topicsAndFormulas';
import { DifficultyTier, UserProgress } from '../types/math';
import { getEffectiveStreak, getTodayAnsweredCount } from './mathEngine';

export interface ShareCardPayload {
  title: string;
  subtitle: string;
  accuracy: number;
  answeredCount: number;
  streak: number;
  personalBest: number;
  tierBreakdown: Array<{ label: string; accuracy: number; count: number }>;
}

export function buildProgressSharePayload(
  progress: UserProgress,
  override?: Partial<ShareCardPayload>
): ShareCardPayload {
  const overallAccuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  const tiers: DifficultyTier[] = [
    DifficultyTier.VERY_EASY,
    DifficultyTier.EASY,
    DifficultyTier.MEIMAD,
  ];

  const tierBreakdown = tiers.map((t) => {
    const stat = progress.tierStats[t];
    const acc = stat.answered > 0 ? Math.round((stat.correct / stat.answered) * 100) : 0;
    return {
      label: TIER_META[t].label,
      accuracy: acc,
      count: stat.answered,
    };
  });

  return {
    title: 'מימ״ד מתמטיקה — סיכום התקדמות',
    subtitle: `היום תרגלתי ${getTodayAnsweredCount(progress)} שאלות`,
    accuracy: overallAccuracy,
    answeredCount: progress.totalAnswered,
    streak: getEffectiveStreak(progress),
    personalBest: progress.personalBestAccuracy,
    tierBreakdown,
    ...override,
  };
}

export async function renderShareCardBlob(
  payload: ShareCardPayload,
  darkMode: boolean
): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Background
  ctx.fillStyle = darkMode ? '#0F172A' : '#F8FAFC';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Inner Card
  const pad = 48;
  ctx.fillStyle = darkMode ? '#1E293B' : '#FFFFFF';
  ctx.strokeStyle = darkMode ? '#334155' : '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(pad, pad, canvas.width - pad * 2, canvas.height - pad * 2, 28);
  ctx.fill();
  ctx.stroke();

  // Accent top stripe
  ctx.fillStyle = '#0284C7';
  ctx.beginPath();
  ctx.roundRect(pad + 36, pad + 36, 96, 8, 4);
  ctx.fill();

  // Right-aligned RTL text setup
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';

  // Brand + Title
  ctx.fillStyle = darkMode ? '#F1F5F9' : '#0F172A';
  ctx.font = '700 42px Heebo, sans-serif';
  ctx.fillText(payload.title, canvas.width - pad - 44, pad + 106);

  ctx.fillStyle = darkMode ? '#94A3B8' : '#475569';
  ctx.font = '500 24px Heebo, sans-serif';
  ctx.fillText(payload.subtitle, canvas.width - pad - 44, pad + 152);

  // 3 KPI Boxes
  const kpis = [
    { label: 'דיוק', value: `${payload.accuracy}%` },
    { label: 'רצף ימים', value: `${payload.streak}` },
    { label: 'שיא אישי', value: `${payload.personalBest}%` },
  ];

  const boxWidth = 280;
  const boxHeight = 148;
  const gap = 36;
  const startX = canvas.width - pad - 44 - boxWidth;
  const boxY = pad + 200;

  kpis.forEach((kpi, idx) => {
    const x = startX - idx * (boxWidth + gap);
    ctx.fillStyle = darkMode ? '#0F172A' : '#F1F5F9';
    ctx.beginPath();
    ctx.roundRect(x, boxY, boxWidth, boxHeight, 18);
    ctx.fill();

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = darkMode ? '#94A3B8' : '#475569';
    ctx.font = '500 22px Heebo, sans-serif';
    ctx.fillText(kpi.label, x + boxWidth - 24, boxY + 46);

    ctx.direction = 'ltr';
    ctx.textAlign = 'right';
    ctx.fillStyle = idx === 0 ? '#0284C7' : darkMode ? '#F8FAFC' : '#0F172A';
    ctx.font = '700 54px "IBM Plex Mono", Heebo, sans-serif';
    ctx.fillText(kpi.value, x + boxWidth - 24, boxY + 114);
  });

  // Tier breakdown rows
  const rowYStart = boxY + boxHeight + 54;
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.fillStyle = darkMode ? '#CBD5E1' : '#334155';
  ctx.font = '600 24px Heebo, sans-serif';
  ctx.fillText('פירוט לפי רמת קושי:', canvas.width - pad - 44, rowYStart);

  payload.tierBreakdown.forEach((tier, idx) => {
    const y = rowYStart + 44 + idx * 42;
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = darkMode ? '#94A3B8' : '#475569';
    ctx.font = '500 22px Heebo, sans-serif';
    ctx.fillText(
      `${tier.label} — ${tier.accuracy}% הצלחה (${tier.count} שאלות)`,
      canvas.width - pad - 44,
      y
    );
  });

  // Date stamp
  const dateStr = new Date().toLocaleDateString('he-IL');
  ctx.direction = 'rtl';
  ctx.textAlign = 'left';
  ctx.fillStyle = darkMode ? '#64748B' : '#94A3B8';
  ctx.font = '500 20px Heebo, sans-serif';
  ctx.fillText(dateStr, pad + 44, canvas.height - pad - 32);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export function buildShareTextSummary(payload: ShareCardPayload): string {
  const lines = [
    payload.title,
    payload.subtitle,
    `אחוז דיוק: ${payload.accuracy}%`,
    `רצף ימי תרגול: ${payload.streak}`,
    `שיא אישי: ${payload.personalBest}%`,
  ];
  return lines.join('\n');
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/**
 * Shares the progress card image. Android app: native share sheet (the WebView has
 * no reliable navigator.share). Browser: Web Share with files, else a PNG download.
 * Cancelling the share sheet is not an error.
 */
export async function shareCardImage(
  blob: Blob,
  fileName: string,
  title: string,
  text: string
): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    const written = await Filesystem.writeFile({
      path: fileName,
      data: await blobToBase64(blob),
      directory: Directory.Cache,
    });
    await Share.share({ title, text, files: [written.uri] });
    return;
  }
  const file = new File([blob], fileName, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    await navigator.share({ files: [file], title, text });
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}
