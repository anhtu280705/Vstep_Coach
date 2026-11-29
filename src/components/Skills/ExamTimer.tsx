import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { TimerPreset } from '../../types';

interface ExamTimerProps {
  presets: TimerPreset[];
}

export const ExamTimer: React.FC<ExamTimerProps> = ({ presets }) => {
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(presets[0]?.seconds ?? 1200);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setSelectedPresetIdx(0);
    setSecondsLeft(presets[0]?.seconds ?? 1200);
    setRunning(false);
  }, [presets]);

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

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const handleSelectPreset = (idx: number) => {
    setSelectedPresetIdx(idx);
    setSecondsLeft(presets[idx].seconds);
    setRunning(false);
  };

  return (
    <div className="ui-raised rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
          <Timer className="w-4 h-4 text-[var(--accent)]" />
          Đồng hồ bấm giờ luyện thi thực chiến
        </div>
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p, idx) => (
            <button
              key={p.label}
              onClick={() => handleSelectPreset(idx)}
              className={`h-8 px-2.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                selectedPresetIdx === idx
                  ? 'ui-active-row border border-[var(--border-strong)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div
          className={`font-mono text-3xl font-medium tabular-nums ${
            secondsLeft === 0 ? 'text-[var(--negative)]' : 'text-[var(--text-primary)]'
          }`}
        >
          {formatted}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setRunning((r) => !r)}
            className="ui-btn-primary h-9 inline-flex items-center gap-1.5 px-4 rounded-lg text-xs font-medium cursor-pointer"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Tạm dừng' : secondsLeft === 0 ? 'Chạy lại' : 'Bắt đầu'}
          </button>
          <button
            onClick={() => {
              setRunning(false);
              setSecondsLeft(presets[selectedPresetIdx]?.seconds ?? 1200);
            }}
            title="Đặt lại"
            className="ui-btn-secondary h-9 w-9 inline-flex items-center justify-center rounded-lg text-[var(--text-secondary)] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
