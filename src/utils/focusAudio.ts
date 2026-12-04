export type FocusTrackId = 'lofi' | 'rain-piano' | 'ambient' | 'alpha' | 'rain';

export interface FocusTrackMeta {
  id: FocusTrackId;
  label: string;
  shortLabel: string;
  desc: string;
}

export const FOCUS_TRACKS: FocusTrackMeta[] = [
  {
    id: 'lofi',
    label: 'Lo-Fi Piano',
    shortLabel: 'Lo-Fi',
    desc: 'Hợp âm êm dịu, thư thái',
  },
  {
    id: 'rain-piano',
    label: 'Mưa & Piano',
    shortLabel: 'Mưa·P',
    desc: 'Tiếng mưa nhẹ + nốt piano chậm',
  },
  {
    id: 'ambient',
    label: 'Ambient Pad',
    shortLabel: 'Ambient',
    desc: 'Âm nền sâu, tập trung cao',
  },
  {
    id: 'alpha',
    label: 'Sóng Alpha 10Hz',
    shortLabel: 'Alpha',
    desc: 'Sóng dịu hỗ trợ ghi nhớ sâu',
  },
  {
    id: 'rain',
    label: 'Tiếng mưa rơi',
    shortLabel: 'Mưa',
    desc: 'Tiếng mưa tự nhiên, không giai điệu',
  },
];

export interface FocusAudioState {
  isPlaying: boolean;
  trackId: FocusTrackId;
  volume: number; // 0..1
  muted: boolean;
}

const STORAGE_KEY = 'atus_focus_music_v1';

type Listener = (state: FocusAudioState) => void;

function loadSavedPrefs(): { trackId: FocusTrackId; volume: number } {
  const fallback = { trackId: 'lofi' as FocusTrackId, volume: 0.45 };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<{ trackId: string; volume: number }>;
    const validTrack = FOCUS_TRACKS.some((t) => t.id === parsed.trackId)
      ? (parsed.trackId as FocusTrackId)
      : fallback.trackId;
    const validVolume =
      typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
        ? Math.min(1, Math.max(0, parsed.volume))
        : fallback.volume;
    return { trackId: validTrack, volume: validVolume };
  } catch {
    return fallback;
  }
}

function savePrefs(trackId: FocusTrackId, volume: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ trackId, volume }));
  } catch {
    // Ignore storage quota / private mode issues
  }
}

class FocusAudioEngine {
  private ctx: AudioContext | null = null;
  private trackBus: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private duckGain: GainNode | null = null;
  private delaySend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private activeStoppables: Array<{ stop: (when?: number) => void; disconnect: () => void }> = [];
  private activeNodes: AudioNode[] = [];
  private timers: number[] = [];
  private duckSafetyTimer: number | null = null;
  private pauseCleanupTimer: number | null = null;

  private state: FocusAudioState;
  private listeners = new Set<Listener>();

  constructor() {
    const prefs = loadSavedPrefs();
    this.state = {
      isPlaying: false,
      trackId: prefs.trackId,
      volume: prefs.volume,
      muted: false,
    };
  }

  getState(): FocusAudioState {
    return { ...this.state };
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snapshot = this.getState();
    this.listeners.forEach((fn) => fn(snapshot));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const trackBus = ctx.createGain();
      const masterGain = ctx.createGain();
      const duckGain = ctx.createGain();
      const compressor = ctx.createDynamicsCompressor();

      compressor.threshold.value = -18;
      compressor.knee.value = 18;
      compressor.ratio.value = 3;
      compressor.attack.value = 0.02;
      compressor.release.value = 0.25;

      masterGain.gain.value = 0;
      duckGain.gain.value = 1;

      trackBus.connect(masterGain);
      masterGain.connect(duckGain);
      duckGain.connect(compressor);
      compressor.connect(ctx.destination);

      // Shared warm stereo feedback delay for gentle felt-piano / pad tails
      const delaySend = ctx.createGain();
      delaySend.gain.value = 0.28;
      const delayL = ctx.createDelay(1.0);
      delayL.delayTime.value = 0.36;
      const delayR = ctx.createDelay(1.0);
      delayR.delayTime.value = 0.52;

      const lpL = ctx.createBiquadFilter();
      lpL.type = 'lowpass';
      lpL.frequency.value = 1800;
      const lpR = ctx.createBiquadFilter();
      lpR.type = 'lowpass';
      lpR.frequency.value = 1800;

      const fbL = ctx.createGain();
      fbL.gain.value = 0.26;
      const fbR = ctx.createGain();
      fbR.gain.value = 0.26;

      const merger = ctx.createChannelMerger(2);

      delaySend.connect(delayL);
      delaySend.connect(delayR);

      delayL.connect(lpL);
      lpL.connect(fbL);
      fbL.connect(delayR);

      delayR.connect(lpR);
      lpR.connect(fbR);
      fbR.connect(delayL);

      lpL.connect(merger, 0, 0);
      lpR.connect(merger, 0, 1);
      merger.connect(masterGain);

      this.ctx = ctx;
      this.trackBus = trackBus;
      this.masterGain = masterGain;
      this.duckGain = duckGain;
      this.delaySend = delaySend;
      this.noiseBuffer = this.buildPinkNoiseBuffer(ctx);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Browser may require gesture
      });
    }

    return this.ctx;
  }

  private buildPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch += 1) {
      const data = buffer.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;

      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }

      // Smooth crossfade boundary (first/last 2048 samples) for seamless looping
      const fadeSamples = 2048;
      for (let i = 0; i < fadeSamples; i += 1) {
        const t = i / fadeSamples;
        const tailIdx = length - fadeSamples + i;
        const blended = data[i] * t + data[tailIdx] * (1 - t);
        data[i] = blended;
        data[tailIdx] = blended;
      }
    }

    return buffer;
  }

  private applyTargetVolume(immediate = false): void {
    if (!this.ctx || !this.masterGain) return;
    const target = this.state.isPlaying && !this.state.muted ? this.state.volume : 0;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    if (immediate) {
      this.masterGain.gain.setValueAtTime(target, now);
    } else {
      this.masterGain.gain.setTargetAtTime(target, now, 0.09);
    }
  }

  private trackInterval(fn: () => void, ms: number): void {
    const id = window.setInterval(fn, ms);
    this.timers.push(id);
  }

  private stopActiveTrack(): void {
    for (const id of this.timers) {
      window.clearInterval(id);
      window.clearTimeout(id);
    }
    this.timers = [];

    for (const src of this.activeStoppables) {
      try {
        src.stop();
      } catch {
        // Ignore already-stopped nodes
      }
      try {
        src.disconnect();
      } catch {
        // Ignore
      }
    }
    this.activeStoppables = [];

    for (const node of this.activeNodes) {
      try {
        node.disconnect();
      } catch {
        // Ignore
      }
    }
    this.activeNodes = [];
  }

  private playFeltNote(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    sendRatio = 0.35
  ): void {
    if (!this.ctx || !this.trackBus || !this.delaySend) return;
    const ctx = this.ctx;

    const oscMain = ctx.createOscillator();
    oscMain.type = 'triangle';
    oscMain.frequency.setValueAtTime(freq, startTime);

    const oscSub = ctx.createOscillator();
    oscSub.type = 'sine';
    oscSub.frequency.setValueAtTime(freq, startTime);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(2600, freq * 5), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.4), startTime + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const subGain = ctx.createGain();
    subGain.gain.value = 0.55;

    const send = ctx.createGain();
    send.gain.value = sendRatio;

    oscMain.connect(filter);
    oscSub.connect(subGain);
    subGain.connect(filter);
    filter.connect(env);
    env.connect(this.trackBus);
    env.connect(send);
    send.connect(this.delaySend);

    oscMain.start(startTime);
    oscSub.start(startTime);
    oscMain.stop(startTime + duration + 0.05);
    oscSub.stop(startTime + duration + 0.05);

    oscMain.onended = () => {
      try {
        oscMain.disconnect();
        oscSub.disconnect();
        subGain.disconnect();
        filter.disconnect();
        env.disconnect();
        send.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    };
  }

  private startRainLayer(level: number, brightenHz = 1200): void {
    if (!this.ctx || !this.trackBus || !this.noiseBuffer) return;
    const ctx = this.ctx;

    // Layer 1: Warm soft background patter
    const src1 = ctx.createBufferSource();
    src1.buffer = this.noiseBuffer;
    src1.loop = true;

    const bp1 = ctx.createBiquadFilter();
    bp1.type = 'bandpass';
    bp1.frequency.value = brightenHz;
    bp1.Q.value = 0.55;

    const lp1 = ctx.createBiquadFilter();
    lp1.type = 'lowpass';
    lp1.frequency.value = brightenHz * 2.2;

    const gain1 = ctx.createGain();
    gain1.gain.value = level;

    // Gentle LFO breathing on rain intensity
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.11;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = level * 0.22;
    lfo.connect(lfoDepth);
    lfoDepth.connect(gain1.gain);

    // Layer 2: Deep distant rain rumble
    const src2 = ctx.createBufferSource();
    src2.buffer = this.noiseBuffer;
    src2.loop = true;
    src2.playbackRate.value = 0.72;

    const lp2 = ctx.createBiquadFilter();
    lp2.type = 'lowpass';
    lp2.frequency.value = 340;

    const gain2 = ctx.createGain();
    gain2.gain.value = level * 0.85;

    src1.connect(bp1);
    bp1.connect(lp1);
    lp1.connect(gain1);
    gain1.connect(this.trackBus);

    src2.connect(lp2);
    lp2.connect(gain2);
    gain2.connect(this.trackBus);

    src1.start();
    src2.start();
    lfo.start();

    this.activeStoppables.push(src1, src2, lfo);
    this.activeNodes.push(bp1, lp1, gain1, lfoDepth, lp2, gain2);
  }

  private startTrack(trackId: FocusTrackId): void {
    this.stopActiveTrack();
    if (!this.ctx || !this.trackBus) return;
    const ctx = this.ctx;

    if (trackId === 'lofi') {
      // Soft vinyl noise bed
      this.startRainLayer(0.05, 850);

      // Warm jazz/lofi seventh progression (Dm9 -> G13 -> Cmaj9 -> Am9)
      const chords = [
        [146.83, 220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66, 349.23],
        [130.81, 196.0, 246.94, 293.66],
        [110.0, 196.0, 246.94, 329.63],
      ];
      const melodyScale = [523.25, 587.33, 659.25, 783.99, 880.0];
      let step = 0;

      const scheduleBar = () => {
        if (!this.ctx || !this.state.isPlaying) return;
        const now = this.ctx.currentTime + 0.04;
        const chord = chords[step % chords.length];
        chord.forEach((f, idx) => {
          this.playFeltNote(f, now + idx * 0.07, 2.7, 0.095, 0.42);
        });
        // Sparse delicate top melody
        if (step % 2 === 0) {
          const n1 = melodyScale[(step * 2) % melodyScale.length];
          const n2 = melodyScale[(step * 2 + 2) % melodyScale.length];
          this.playFeltNote(n1, now + 0.9, 1.5, 0.06, 0.55);
          this.playFeltNote(n2, now + 1.85, 1.6, 0.055, 0.55);
        } else {
          const n3 = melodyScale[(step + 1) % melodyScale.length];
          this.playFeltNote(n3, now + 1.35, 1.7, 0.058, 0.55);
        }
        step += 1;
      };

      scheduleBar();
      this.trackInterval(scheduleBar, 2800);
      return;
    }

    if (trackId === 'rain-piano') {
      this.startRainLayer(0.32, 1100);
      const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
      let tick = 0;

      const playCalmPhrase = () => {
        if (!this.ctx || !this.state.isPlaying) return;
        const now = this.ctx.currentTime + 0.05;
        const root = tick % 2 === 0 ? 130.81 : 174.61;
        this.playFeltNote(root, now, 3.8, 0.09, 0.5);
        this.playFeltNote(root * 1.5, now + 0.12, 3.4, 0.065, 0.5);

        const noteA = pentatonic[(tick * 3) % pentatonic.length];
        const noteB = pentatonic[(tick * 3 + 2) % pentatonic.length];
        this.playFeltNote(noteA, now + 0.85, 2.6, 0.07, 0.6);
        if (tick % 3 !== 2) {
          this.playFeltNote(noteB, now + 2.1, 2.5, 0.06, 0.6);
        }
        tick += 1;
      };

      playCalmPhrase();
      this.trackInterval(playCalmPhrase, 3600);
      return;
    }

    if (trackId === 'ambient') {
      const padChords = [
        [130.81, 196.0, 246.94, 293.66],
        [110.0, 164.81, 220.0, 261.63],
        [146.83, 220.0, 261.63, 329.63],
      ];
      let idx = 0;

      const triggerPad = () => {
        if (!this.ctx || !this.state.isPlaying || !this.trackBus || !this.delaySend) return;
        const now = this.ctx.currentTime + 0.05;
        const chord = padChords[idx % padChords.length];
        const duration = 6.2;

        chord.forEach((freq) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);

          const oscWarm = ctx.createOscillator();
          oscWarm.type = 'triangle';
          oscWarm.frequency.setValueAtTime(freq * 1.002, now);

          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(520, now);

          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(0.055, now + 2.2);
          env.gain.linearRampToValueAtTime(0.045, now + 4.0);
          env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

          const warmGain = ctx.createGain();
          warmGain.gain.value = 0.25;

          osc.connect(lp);
          oscWarm.connect(warmGain);
          warmGain.connect(lp);
          lp.connect(env);
          env.connect(this.trackBus!);
          env.connect(this.delaySend!);

          osc.start(now);
          oscWarm.start(now);
          osc.stop(now + duration + 0.1);
          oscWarm.stop(now + duration + 0.1);

          osc.onended = () => {
            try {
              osc.disconnect();
              oscWarm.disconnect();
              warmGain.disconnect();
              lp.disconnect();
              env.disconnect();
            } catch {
              // Ignore
            }
          };
        });

        idx += 1;
      };

      triggerPad();
      this.trackInterval(triggerPad, 4800);
      return;
    }

    if (trackId === 'alpha') {
      // 10 Hz Alpha binaural carrier (196 Hz L, 206 Hz R) + soft warm fifth bed
      const oscL = ctx.createOscillator();
      oscL.type = 'sine';
      oscL.frequency.value = 196;

      const oscR = ctx.createOscillator();
      oscR.type = 'sine';
      oscR.frequency.value = 206;

      const gainL = ctx.createGain();
      gainL.gain.value = 0.085;
      const gainR = ctx.createGain();
      gainR.gain.value = 0.085;

      const merger = ctx.createChannelMerger(2);
      oscL.connect(gainL);
      oscR.connect(gainR);
      gainL.connect(merger, 0, 0);
      gainR.connect(merger, 0, 1);
      merger.connect(this.trackBus);

      // Warm sub-octave & fifth cushion
      const padLow = ctx.createOscillator();
      padLow.type = 'sine';
      padLow.frequency.value = 98;
      const padFifth = ctx.createOscillator();
      padFifth.type = 'sine';
      padFifth.frequency.value = 293.66;

      const padGain = ctx.createGain();
      padGain.gain.value = 0.055;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.16;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.015;
      lfo.connect(lfoGain);
      lfoGain.connect(padGain.gain);

      padLow.connect(padGain);
      padFifth.connect(padGain);
      padGain.connect(this.trackBus);

      oscL.start();
      oscR.start();
      padLow.start();
      padFifth.start();
      lfo.start();

      this.activeStoppables.push(oscL, oscR, padLow, padFifth, lfo);
      this.activeNodes.push(gainL, gainR, merger, padGain, lfoGain);
      return;
    }

    // trackId === 'rain'
    this.startRainLayer(0.42, 1250);
  }

  play(): void {
    if (this.pauseCleanupTimer !== null) {
      window.clearTimeout(this.pauseCleanupTimer);
      this.pauseCleanupTimer = null;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.state.isPlaying = true;
    this.startTrack(this.state.trackId);
    this.applyTargetVolume();
    this.emit();
  }

  pause(): void {
    if (!this.state.isPlaying) return;
    this.state.isPlaying = false;
    this.applyTargetVolume();
    this.emit();

    if (this.pauseCleanupTimer !== null) {
      window.clearTimeout(this.pauseCleanupTimer);
    }
    this.pauseCleanupTimer = window.setTimeout(() => {
      if (!this.state.isPlaying) {
        this.stopActiveTrack();
      }
      this.pauseCleanupTimer = null;
    }, 320);
  }

  toggle(): void {
    if (this.state.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  selectTrack(trackId: FocusTrackId): void {
    if (this.pauseCleanupTimer !== null) {
      window.clearTimeout(this.pauseCleanupTimer);
      this.pauseCleanupTimer = null;
    }

    this.state.trackId = trackId;
    savePrefs(this.state.trackId, this.state.volume);

    const ctx = this.ensureContext();
    if (ctx) {
      this.state.isPlaying = true;
      this.startTrack(trackId);
      this.applyTargetVolume();
    }
    this.emit();
  }

  setVolume(volume: number): void {
    const clamped = Math.min(1, Math.max(0, volume));
    this.state.volume = clamped;
    if (clamped > 0 && this.state.muted) {
      this.state.muted = false;
    }
    savePrefs(this.state.trackId, this.state.volume);
    this.applyTargetVolume();
    this.emit();
  }

  toggleMute(): void {
    this.state.muted = !this.state.muted;
    this.applyTargetVolume();
    this.emit();
  }

  setDucked(ducked: boolean): void {
    if (this.duckSafetyTimer !== null) {
      window.clearTimeout(this.duckSafetyTimer);
      this.duckSafetyTimer = null;
    }
    if (!this.ctx || !this.duckGain) return;

    const now = this.ctx.currentTime;
    const target = ducked ? 0.25 : 1;
    this.duckGain.gain.cancelScheduledValues(now);
    this.duckGain.gain.setTargetAtTime(target, now, ducked ? 0.06 : 0.18);

    if (ducked) {
      this.duckSafetyTimer = window.setTimeout(() => {
        this.setDucked(false);
      }, 8000);
    }
  }
}

export const focusAudio = new FocusAudioEngine();

export function duckFocusAudio(ducked: boolean): void {
  focusAudio.setDucked(ducked);
}
