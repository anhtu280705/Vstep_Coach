import React from 'react';
import { BellRing, Clock, Pause, Play, RotateCcw } from 'lucide-react';
import { playFinishChime, unlockAudio } from '../../utils/chime';
import {
  FOCUS_PRESETS,
  formatFocusClock,
  useFocusTimer,
} from '../../utils/focusTimer';

interface StudyFocusBarProps {
  dayNumber: number;
  doneMinutes: number;
  totalMinutes: number;
}

function requestNotificationPermissionOnce(): void {
  try {
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'default'
    ) {
      void Notification.requestPermission().catch(() => {});
    }
  } catch {
    // Ignore unsupported Notification environments
  }
}

export const StudyFocusBar: React.FC<StudyFocusBarProps> = ({
  dayNumber,
  doneMinutes,
  totalMinutes,
}) => {
  const { state, remainingMs, start, pause, reset, selectPreset } =
    useFocusTimer();

  const secondsLeft = Math.ceil(remainingMs / 1000);
  const formatted = formatFocusClock(secondsLeft);
  const isFinished = state.finishedAt !== null && secondsLeft === 0;

  const timePct =
    totalMinutes > 0
      ? Math.min(100, Math.round((doneMinutes / totalMinutes) * 100))
      : 0;

  const handlePrimaryClick = () => {
    if (state.running) {
      pause();
      return;
    }
    requestNotificationPermissionOnce();
    if (secondsLeft === 0) {
      reset();
    }
    start();
  };

  const handleTestChime = () => {
    unlockAudio();
    playFinishChime();
  };

  return (
    <div className="ui-card rounded-xl p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
      {/* Left: Daily minutes progress */}
      <div className="hue-blue lg:col-span-5 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-2 font-medium text-[var(--text-secondary)]">
            <Clock className="w-4 h-4 hue-text shrink-0" />
            Thời lượng học ngày {dayNumber}/14
          </span>
          <span className="font-mono font-semibold tabular-nums hue-text">
            {doneMinutes}/{totalMinutes}p ({timePct}%)
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-[var(--bg-raised)] overflow-hidden">
          <div
            className="h-full w-full hue-fill transition-transform duration-300 ease-[var(--ease-out)] origin-left"
            style={{ transform: `scaleX(${timePct / 100})` }}
          />
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          Gợi ý chia 2 tiếng: 35p Từ vựng · 25p Ngữ pháp · 25p Kỹ năng · 35p Thực chiến
        </p>
      </div>

      {/* Right: Focus Timer */}
      <div className="lg:col-span-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3 lg:pl-5 lg:border-l border-[var(--border-hairline)]">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
            <span>Đồng hồ tập trung</span>
            {state.running && (
              <span className="ui-chip hue-accent">
                <span className="ui-live-dot" />
                Đang tập trung
              </span>
            )}
            {!state.running && isFinished && (
              <span className="ui-chip hue-green">Hoàn thành phiên!</span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FOCUS_PRESETS.map((p, idx) => (
              <button
                key={p.label}
                onClick={() => selectPreset(idx)}
                className={`h-8 px-3 rounded-lg text-xs font-medium cursor-pointer transition-colors border ${
                  state.presetIdx === idx
                    ? 'hue-accent hue-bg-soft hue-border hue-text'
                    : 'bg-transparent border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
          <span
            className={`font-mono text-2xl font-semibold tabular-nums ${
              secondsLeft === 0
                ? 'text-[var(--positive)]'
                : state.running
                ? 'text-[var(--accent)]'
                : 'text-[var(--text-primary)]'
            }`}
          >
            {formatted}
          </span>
          <button
            onClick={handlePrimaryClick}
            className="ui-btn-primary h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            {state.running ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                Tạm dừng
              </>
            ) : secondsLeft === 0 ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                Chạy lại
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                Bắt đầu
              </>
            )}
          </button>
          <button
            onClick={reset}
            title="Đặt lại đồng hồ"
            aria-label="Đặt lại đồng hồ"
            className="ui-btn-secondary h-9 w-9 inline-flex items-center justify-center rounded-lg text-[var(--text-secondary)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleTestChime}
            title="Nghe thử chuông báo"
            aria-label="Nghe thử chuông báo"
            className="ui-btn-secondary h-9 w-9 inline-flex items-center justify-center rounded-lg text-[var(--text-secondary)] cursor-pointer"
          >
            <BellRing className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
