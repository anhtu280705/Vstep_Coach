import React, { useEffect, useState } from 'react';
import { Clock, Pause, Play, RotateCcw } from 'lucide-react';

interface StudyFocusBarProps {
  dayNumber: number;
  doneMinutes: number;
  totalMinutes: number;
}

const FOCUS_PRESETS = [
  { label: '25p · Pomodoro', seconds: 25 * 60 },
  { label: '50p · Chặng sâu', seconds: 50 * 60 },
  { label: '120p · Ca 2 tiếng', seconds: 120 * 60 },
];

export const StudyFocusBar: React.FC<StudyFocusBarProps> = ({
  dayNumber,
  doneMinutes,
  totalMinutes,
}) => {
  const [presetIdx, setPresetIdx] = useState(2);
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_PRESETS[2].seconds);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const hours = Math.floor(secondsLeft / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;
  const formatted =
    hours > 0
      ? `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
      : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const timePct =
    totalMinutes > 0
      ? Math.min(100, Math.round((doneMinutes / totalMinutes) * 100))
      : 0;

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
            {running && (
              <span className="ui-chip hue-accent">
                <span className="ui-live-dot" />
                Đang tập trung
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FOCUS_PRESETS.map((p, idx) => (
              <button
                key={p.label}
                onClick={() => {
                  setPresetIdx(idx);
                  setSecondsLeft(p.seconds);
                  setRunning(false);
                }}
                className={`h-8 px-3 rounded-lg text-xs font-medium cursor-pointer transition-colors border ${
                  presetIdx === idx
                    ? 'hue-accent hue-bg-soft hue-border hue-text'
                    : 'bg-transparent border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <span
            className={`font-mono text-2xl font-semibold tabular-nums ${
              secondsLeft === 0
                ? 'text-[var(--positive)]'
                : running
                ? 'text-[var(--accent)]'
                : 'text-[var(--text-primary)]'
            }`}
          >
            {formatted}
          </span>
          <button
            onClick={() => setRunning((r) => !r)}
            className="ui-btn-primary h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg text-xs font-medium cursor-pointer"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {running ? 'Tạm dừng' : 'Bắt đầu'}
          </button>
          <button
            onClick={() => {
              setRunning(false);
              setSecondsLeft(FOCUS_PRESETS[presetIdx].seconds);
            }}
            title="Đặt lại đồng hồ"
            className="ui-btn-secondary h-9 w-9 inline-flex items-center justify-center rounded-lg text-[var(--text-secondary)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
