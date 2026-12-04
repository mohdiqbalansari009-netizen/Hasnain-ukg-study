import { Language } from '../types';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTapSound(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(760, ctx.currentTime + 0.06);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  } catch {
    // Audio playback blocked or unavailable
  }
}

export function playSuccessSound(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = ctx.currentTime + idx * 0.075;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.16, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.24);
    });
  } catch {
    // Ignore audio error
  }
}

export function playTryAgainSound(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    // Gentle soft boop, never harsh
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(260, ctx.currentTime + 0.16);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.19);
  } catch {
    // Ignore audio error
  }
}

export function playCelebrationSound(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const melody = [523.25, 659.25, 783.99, 659.25, 1046.5];
    const times = [0, 0.11, 0.22, 0.34, 0.45];
    melody.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = ctx.currentTime + times[i];
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.32);
    });
  } catch {
    // Ignore
  }
}

export function speakText(
  text: string,
  lang: Language = 'en',
  options?: { enabled?: boolean; slow?: boolean; forceLang?: 'hi-IN' | 'en-IN' }
): void {
  if (options?.enabled === false) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);

    // Auto-detect Devanagari characters so Hindi letters always sound authentic even in English mode
    const hasDevanagari = /[\u0900-\u097F]/.test(text);
    const targetLang = options?.forceLang || (hasDevanagari || lang === 'hi' ? 'hi-IN' : 'en-IN');
    utterance.lang = targetLang;
    utterance.rate = options?.slow ? 0.72 : 0.88;
    utterance.pitch = 1.12;

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const exactMatch = voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase());
      const prefixMatch = voices.find((v) =>
        v.lang.toLowerCase().startsWith(targetLang.slice(0, 2).toLowerCase())
      );
      if (exactMatch) utterance.voice = exactMatch;
      else if (prefixMatch) utterance.voice = prefixMatch;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Speech synthesis unavailable
  }
}

const POSITIVE_MESSAGES_EN = [
  'Very Good!',
  'Well Done!',
  'Super Star!',
  'Awesome!',
  'Great Job!',
];

const POSITIVE_MESSAGES_HI = [
  'शाबाश!',
  'बहुत अच्छा!',
  'वाह, कमाल कर दिया!',
  'सुपर स्टार!',
  'एकदम सही!',
];

const RETRY_MESSAGES_EN = ['Try Again!', 'You can do it!', 'Almost there!'];
const RETRY_MESSAGES_HI = ['फिर से कोशिश करो!', 'तुम कर सकते हो!', 'एक बार और देखो!'];

export function getEncouragement(isCorrect: boolean, lang: Language): string {
  const pool = isCorrect
    ? lang === 'hi'
      ? POSITIVE_MESSAGES_HI
      : POSITIVE_MESSAGES_EN
    : lang === 'hi'
      ? RETRY_MESSAGES_HI
      : RETRY_MESSAGES_EN;
  return pool[Math.floor(Math.random() * pool.length)];
}
