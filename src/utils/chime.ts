let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (sharedAudioCtx) return sharedAudioCtx;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  try {
    sharedAudioCtx = new Ctor();
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/**
 * Unlock/resume the shared Web Audio context from a user gesture so
 * completion chimes can play reliably when the focus timer finishes.
 */
export function unlockAudio(): void {
  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume();
    }
  } catch {
    // Ignore environments blocking audio context creation
  }
}

function scheduleBellNote(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  durationSec: number
): void {
  const mainGain = ctx.createGain();
  mainGain.gain.setValueAtTime(0.0001, startTime);
  mainGain.gain.linearRampToValueAtTime(0.22, startTime + 0.015);
  mainGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);
  mainGain.connect(ctx.destination);

  const mainOsc = ctx.createOscillator();
  mainOsc.type = 'sine';
  mainOsc.frequency.setValueAtTime(freq, startTime);
  mainOsc.connect(mainGain);
  mainOsc.start(startTime);
  mainOsc.stop(startTime + durationSec + 0.05);

  const partialGain = ctx.createGain();
  partialGain.gain.setValueAtTime(0.0001, startTime);
  partialGain.gain.linearRampToValueAtTime(0.22 * 0.15, startTime + 0.015);
  partialGain.gain.exponentialRampToValueAtTime(
    0.0001,
    startTime + durationSec * 0.75
  );
  partialGain.connect(ctx.destination);

  const partialOsc = ctx.createOscillator();
  partialOsc.type = 'triangle';
  partialOsc.frequency.setValueAtTime(freq * 2, startTime);
  partialOsc.connect(partialGain);
  partialOsc.start(startTime);
  partialOsc.stop(startTime + durationSec + 0.05);
}

/**
 * Play a warm two-phrase bell chime (C5-E5-G5-C6 repeated twice).
 */
export function playFinishChime(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const trigger = () => {
      const base = ctx.currentTime + 0.03;
      const phraseNotes: Array<{ freq: number; offset: number; dur: number }> = [
        { freq: 523.25, offset: 0.0, dur: 1.05 }, // C5
        { freq: 659.25, offset: 0.22, dur: 1.05 }, // E5
        { freq: 783.99, offset: 0.44, dur: 1.05 }, // G5
        { freq: 1046.5, offset: 0.66, dur: 1.35 }, // C6 held longer
      ];

      for (const phraseOffset of [0, 1.4]) {
        for (const n of phraseNotes) {
          scheduleBellNote(ctx, n.freq, base + phraseOffset + n.offset, n.dur);
        }
      }
    };

    if (ctx.state === 'suspended') {
      void ctx.resume().then(trigger).catch(() => {});
    } else {
      trigger();
    }
  } catch {
    // No-op when Web Audio API is unavailable
  }
}
