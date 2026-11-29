/**
 * Text-to-Speech (TTS) adapter for Hebrew math.
 * Disabled by default in UserSettings (`ttsEnabled: false`) because standard browser
 * speech engines frequently misread mathematical expressions, fractions, and RTL numbers.
 * When explicitly enabled by the user, this helper converts LaTeX tokens into spoken Hebrew.
 */

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (isTtsSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function mathToSpokenHebrew(rawText: string): string {
  return rawText
    .replace(/\$/g, '')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 חלקי $2')
    .replace(/\\sqrt\{([^}]+)\}/g, 'שורש של $1')
    .replace(/\^2/g, ' בריבוע ')
    .replace(/\^3/g, ' בשלישית ')
    .replace(/\^\{([^}]+)\}/g, ' בחזקת $1 ')
    .replace(/\\cdot/g, ' כפול ')
    .replace(/\\times/g, ' כפול ')
    .replace(/\\pi/g, ' פאי ')
    .replace(/\\%/g, ' אחוז ')
    .replace(/\\circ/g, ' מעלות ')
    .replace(/\\le/g, ' קטן או שווה ל ')
    .replace(/\\ge/g, ' גדול או שווה ל ')
    .replace(/\\ne/g, ' שונה מ ')
    .replace(/\\Rightarrow/g, ' מכאן ש ')
    .replace(/\\dots/g, ' וכולי ')
    .replace(/\\_\\_/g, ' מספר חסר ')
    .replace(/\\/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function speakMathText(rawText: string, enabled: boolean): void {
  if (!enabled || !isTtsSupported()) return;
  stopSpeaking();
  const spoken = mathToSpokenHebrew(rawText);
  if (!spoken) return;
  const utterance = new SpeechSynthesisUtterance(spoken);
  utterance.lang = 'he-IL';
  utterance.rate = 0.95;
  window.speechSynthesis.speak(utterance);
}
