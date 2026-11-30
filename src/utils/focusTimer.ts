import { useEffect, useState, useSyncExternalStore } from 'react';
import { unlockAudio } from './chime';

const FOCUS_TIMER_STORAGE_KEY = 'atus_focus_timer_v1';

export const FOCUS_PRESETS = [
  { label: '25p · Pomodoro', seconds: 25 * 60 },
  { label: '50p · Chặng sâu', seconds: 50 * 60 },
  { label: '120p · Ca 2 tiếng', seconds: 120 * 60 },
] as const;

export interface FocusTimerState {
  presetIdx: number;
  running: boolean;
  endAt: number | null;
  remainingMs: number;
  finishedAt: number | null;
}

const DEFAULT_PRESET_IDX = 2;

function getDefaultState(): FocusTimerState {
  return {
    presetIdx: DEFAULT_PRESET_IDX,
    running: false,
    endAt: null,
    remainingMs: FOCUS_PRESETS[DEFAULT_PRESET_IDX].seconds * 1000,
    finishedAt: null,
  };
}

function loadInitialState(): FocusTimerState {
  if (typeof window === 'undefined') return getDefaultState();
  try {
    const raw = window.localStorage.getItem(FOCUS_TIMER_STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<FocusTimerState>;
    if (!parsed || typeof parsed !== 'object') return getDefaultState();

    const presetIdx =
      typeof parsed.presetIdx === 'number' &&
      Number.isInteger(parsed.presetIdx) &&
      parsed.presetIdx >= 0 &&
      parsed.presetIdx < FOCUS_PRESETS.length
        ? parsed.presetIdx
        : DEFAULT_PRESET_IDX;

    const maxPresetMs = FOCUS_PRESETS[presetIdx].seconds * 1000;
    const running = typeof parsed.running === 'boolean' ? parsed.running : false;
    const endAt =
      typeof parsed.endAt === 'number' && Number.isFinite(parsed.endAt)
        ? parsed.endAt
        : null;
    const remainingMs =
      typeof parsed.remainingMs === 'number' &&
      Number.isFinite(parsed.remainingMs) &&
      parsed.remainingMs >= 0
        ? parsed.remainingMs
        : maxPresetMs;
    const finishedAt =
      typeof parsed.finishedAt === 'number' && Number.isFinite(parsed.finishedAt)
        ? parsed.finishedAt
        : null;

    if (running && endAt !== null) {
      const now = Date.now();
      if (endAt <= now) {
        return {
          presetIdx,
          running: false,
          endAt: null,
          remainingMs: 0,
          finishedAt: endAt,
        };
      }
      return {
        presetIdx,
        running: true,
        endAt,
        remainingMs: endAt - now,
        finishedAt: null,
      };
    }

    return {
      presetIdx,
      running: false,
      endAt: null,
      remainingMs,
      finishedAt,
    };
  } catch {
    return getDefaultState();
  }
}

let state: FocusTimerState = loadInitialState();
const listeners = new Set<() => void>();

function saveState(next: FocusTimerState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FOCUS_TIMER_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota or storage restriction errors
  }
}

export function subscribeFocusTimer(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getFocusTimerSnapshot(): FocusTimerState {
  return state;
}

export function setFocusTimerState(partial: Partial<FocusTimerState>): void {
  state = { ...state, ...partial };
  saveState(state);
  listeners.forEach((listener) => listener());
}

export function getRemainingMs(
  s: FocusTimerState,
  now: number = Date.now()
): number {
  if (s.running && s.endAt !== null) {
    return Math.max(0, s.endAt - now);
  }
  return Math.max(0, s.remainingMs);
}

export function formatFocusClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return hours > 0
    ? `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
    : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function startFocusTimer(): void {
  unlockAudio();
  const baseMs =
    state.remainingMs > 0
      ? state.remainingMs
      : FOCUS_PRESETS[state.presetIdx].seconds * 1000;
  const endAt = Date.now() + baseMs;
  setFocusTimerState({
    running: true,
    endAt,
    remainingMs: baseMs,
    finishedAt: null,
  });
}

export function pauseFocusTimer(): void {
  if (!state.running) return;
  const remainingMs = getRemainingMs(state, Date.now());
  setFocusTimerState({
    running: false,
    endAt: null,
    remainingMs,
  });
}

export function resetFocusTimer(): void {
  setFocusTimerState({
    running: false,
    endAt: null,
    remainingMs: FOCUS_PRESETS[state.presetIdx].seconds * 1000,
    finishedAt: null,
  });
}

export function selectFocusPreset(idx: number): void {
  const safeIdx =
    idx >= 0 && idx < FOCUS_PRESETS.length ? idx : DEFAULT_PRESET_IDX;
  setFocusTimerState({
    presetIdx: safeIdx,
    running: false,
    endAt: null,
    remainingMs: FOCUS_PRESETS[safeIdx].seconds * 1000,
    finishedAt: null,
  });
}

export function useFocusTimer() {
  const timerState = useSyncExternalStore(
    subscribeFocusTimer,
    getFocusTimerSnapshot
  );
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!timerState.running) return undefined;
    setNow(Date.now());
    const id = window.setInterval(() => {
      setNow(Date.now());
    }, 250);
    return () => window.clearInterval(id);
  }, [timerState.running, timerState.endAt]);

  const remainingMs = getRemainingMs(timerState, now);

  return {
    state: timerState,
    remainingMs,
    start: startFocusTimer,
    pause: pauseFocusTimer,
    reset: resetFocusTimer,
    selectPreset: selectFocusPreset,
  };
}
