import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Headphones,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { FOCUS_TRACKS, FocusAudioState, focusAudio } from '../../utils/focusAudio';

export const FocusMusicControl: React.FC = () => {
  const [audioState, setAudioState] = useState<FocusAudioState>(() =>
    focusAudio.getState()
  );
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return focusAudio.subscribe(setAudioState);
  }, []);

  useEffect(() => {
    if (!open) return;

    const handleMouseDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const currentTrack =
    FOCUS_TRACKS.find((t) => t.id === audioState.trackId) ?? FOCUS_TRACKS[0];
  const volumePct = Math.round(audioState.volume * 100);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full h-9 flex items-center justify-between px-3 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Headphones
            className={`w-4 h-4 shrink-0 ${
              audioState.isPlaying
                ? 'text-[var(--accent)]'
                : 'text-[var(--text-muted)]'
            }`}
          />
          <span className="truncate">Nhạc tập trung</span>
        </span>
        <span className="flex items-center gap-1.5 text-xs font-mono shrink-0">
          {audioState.isPlaying ? (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--positive)]" />
              <span className="text-[var(--accent)]">{currentTrack.shortLabel}</span>
            </>
          ) : (
            <span className="text-[var(--text-muted)]">Tắt</span>
          )}
        </span>
      </button>

      {open && (
        <div
          className="absolute bottom-full left-0 right-0 mb-2 z-50 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-3 space-y-2.5"
          style={{ boxShadow: 'var(--shadow-float)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-hairline)]">
            <span className="text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap">
              Nhạc không lời
            </span>
            <button
              type="button"
              onClick={() => focusAudio.toggle()}
              className={`h-7 px-2.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                audioState.isPlaying
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/40'
                  : 'ui-btn-primary'
              }`}
            >
              {audioState.isPlaying ? (
                <>
                  <Pause className="w-3 h-3 shrink-0" />
                  <span>Dừng</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 shrink-0" />
                  <span>Phát</span>
                </>
              )}
            </button>
          </div>

          {/* 5 Instrumental Track Options */}
          <div className="space-y-1">
            {FOCUS_TRACKS.map((track) => {
              const isSelected = track.id === audioState.trackId;
              const isActive = isSelected && audioState.isPlaying;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => focusAudio.selectTrack(track.id)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isActive
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : isSelected
                      ? 'border-[var(--border-strong)] bg-[var(--bg-raised)]'
                      : 'border-transparent hover:bg-[var(--bg-raised)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div
                      className={`text-xs font-medium truncate ${
                        isActive
                          ? 'text-[var(--accent)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {track.label}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">
                      {track.desc}
                    </div>
                  </div>
                  {isSelected && (
                    <Check
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive
                          ? 'text-[var(--accent)]'
                          : 'text-[var(--text-muted)]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Volume Slider */}
          <div className="pt-2 border-t border-[var(--border-hairline)] flex items-center gap-2">
            <button
              type="button"
              onClick={() => focusAudio.toggleMute()}
              aria-label={audioState.muted ? 'Bật tiếng' : 'Tắt tiếng'}
              className="p-1 rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
            >
              {audioState.muted || volumePct === 0 ? (
                <VolumeX className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[var(--accent)]" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={audioState.muted ? 0 : volumePct}
              onChange={(e) => focusAudio.setVolume(Number(e.target.value) / 100)}
              aria-label="Âm lượng nhạc nền"
              className="flex-1 h-1.5 accent-[var(--accent)] cursor-pointer"
            />
            <span className="w-8 text-right text-[11px] font-mono tabular-nums text-[var(--text-muted)] shrink-0">
              {audioState.muted ? 0 : volumePct}%
            </span>
          </div>

          {/* Footer hint */}
          <div className="text-[11px] text-[var(--text-muted)] leading-tight">
            Tự nhỏ tiếng khi nghe phát âm · Chạy offline
          </div>
        </div>
      )}
    </div>
  );
};
