import React, { useEffect, useRef, useSyncExternalStore } from 'react';
import { playFinishChime } from '../../utils/chime';
import {
  formatFocusClock,
  getFocusTimerSnapshot,
  getRemainingMs,
  setFocusTimerState,
  subscribeFocusTimer,
} from '../../utils/focusTimer';

const FINISH_TITLE_MS = 10_000;

/**
 * Always-mounted headless watcher that keeps the focus timer accurate across
 * tab switches and background throttling, plays the completion chime, sends a
 * browser notification when permitted, and updates the browser tab title.
 */
export const FocusTimerWatcher: React.FC = () => {
  const timerState = useSyncExternalStore(
    subscribeFocusTimer,
    getFocusTimerSnapshot
  );
  const originalTitleRef = useRef<string>(
    typeof document !== 'undefined' ? document.title : 'ATUS Coach'
  );

  useEffect(() => {
    const baseTitle = originalTitleRef.current;
    return () => {
      if (typeof document !== 'undefined') {
        document.title = baseTitle;
      }
    };
  }, []);

  useEffect(() => {
    if (!timerState.running) {
      if (timerState.finishedAt !== null) {
        const elapsed = Date.now() - timerState.finishedAt;
        if (elapsed < FINISH_TITLE_MS) {
          document.title = '✅ Hết giờ · ATUS Coach';
          const restoreId = window.setTimeout(() => {
            if (!getFocusTimerSnapshot().running) {
              document.title = originalTitleRef.current;
            }
          }, FINISH_TITLE_MS - elapsed);
          return () => window.clearTimeout(restoreId);
        }
      }
      document.title = originalTitleRef.current;
      return undefined;
    }

    const checkTick = () => {
      const snap = getFocusTimerSnapshot();
      if (!snap.running) return;
      const rem = getRemainingMs(snap, Date.now());
      if (rem <= 0) {
        setFocusTimerState({
          running: false,
          endAt: null,
          remainingMs: 0,
          finishedAt: Date.now(),
        });
        playFinishChime();
        try {
          if (
            typeof window !== 'undefined' &&
            'Notification' in window &&
            Notification.permission === 'granted'
          ) {
            new Notification('ATUS Coach', {
              body: 'Hết giờ tập trung! Nghỉ ngơi một chút nhé.',
            });
          }
        } catch {
          // Ignore notification errors in restricted contexts
        }
        return;
      }
      document.title = `⏱ ${formatFocusClock(Math.ceil(rem / 1000))} · ATUS Coach`;
    };

    checkTick();
    const intervalId = window.setInterval(checkTick, 500);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkTick();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [timerState.running, timerState.endAt, timerState.finishedAt]);

  return null;
};
