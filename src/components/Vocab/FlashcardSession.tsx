import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Keyboard,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VocabEase, VocabWord } from '../../types';
import { getNextIntervalLabel } from '../../utils/srs';
import { isTtsSupported, speakText, stopSpeaking } from '../../utils/tts';
import { PostStudyQuiz } from './PostStudyQuiz';

interface FlashcardSessionProps {
  title: string;
  words: VocabWord[];
  checkpointSize?: number;
  onBack: () => void;
}

type SessionPhase = 'flashcard' | 'checkpoint_quiz' | 'all_done';

export const FlashcardSession: React.FC<FlashcardSessionProps> = ({
  title,
  words,
  checkpointSize = 10,
  onBack,
}) => {
  const { state, rateVocabCard, toggleBookmark, updateSettings } = useApp();

  const chunks = useMemo(() => {
    if (words.length === 0) return [];
    const size = Math.max(1, checkpointSize);
    const result: VocabWord[][] = [];
    for (let i = 0; i < words.length; i += size) {
      result.push(words.slice(i, i + size));
    }
    return result;
  }, [words, checkpointSize]);

  const [chunkIndex, setChunkIndex] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [phase, setPhase] = useState<SessionPhase>('flashcard');
  const [sessionRatings, setSessionRatings] = useState<Record<VocabEase, number>>({
    again: 0,
    hard: 0,
    good: 0,
  });

  const currentChunk = chunks[chunkIndex] ?? [];
  const currentWord = currentChunk[cardIndex];
  const cardProgress = currentWord ? state.vocabProgress[currentWord.id] : undefined;
  const ttsAvailable = isTtsSupported();

  const globalIndex = chunkIndex * checkpointSize + cardIndex;
  const remainingInChunk = currentChunk.length - (cardIndex + 1);

  const speakCurrentWord = useCallback(() => {
    if (!currentWord) return;
    speakText(currentWord.word, {
      accent: state.settings.ttsAccent,
      rate: state.settings.ttsRate,
    });
  }, [currentWord, state.settings.ttsAccent, state.settings.ttsRate]);

  const speakCurrentExample = useCallback(() => {
    if (!currentWord) return;
    speakText(currentWord.example, {
      accent: state.settings.ttsAccent,
      rate: state.settings.ttsRate,
    });
  }, [currentWord, state.settings.ttsAccent, state.settings.ttsRate]);

  useEffect(() => {
    if (phase === 'flashcard' && currentWord && state.settings.autoSpeak) {
      const timer = setTimeout(() => {
        speakCurrentWord();
      }, 150);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [phase, chunkIndex, cardIndex, currentWord, state.settings.autoSpeak, speakCurrentWord]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const handleRate = useCallback(
    (ease: VocabEase) => {
      if (!currentWord || phase !== 'flashcard') return;
      rateVocabCard(currentWord.id, ease);
      setSessionRatings((prev) => ({ ...prev, [ease]: prev[ease] + 1 }));

      if (cardIndex + 1 < currentChunk.length) {
        setFlipped(false);
        setCardIndex((i) => i + 1);
      } else {
        stopSpeaking();
        setFlipped(false);
        setPhase('checkpoint_quiz');
      }
    },
    [currentWord, phase, cardIndex, currentChunk.length, rateVocabCard]
  );

  useEffect(() => {
    if (phase !== 'flashcard' || !currentWord) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT') {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        speakCurrentWord();
      } else if (e.key === '1') {
        e.preventDefault();
        handleRate('again');
      } else if (e.key === '2') {
        e.preventDefault();
        handleRate('hard');
      } else if (e.key === '3') {
        e.preventDefault();
        handleRate('good');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, currentWord, speakCurrentWord, handleRate]);

  if (words.length === 0) {
    return (
      <div className="ui-card rounded-xl p-8 text-center space-y-3">
        <p className="text-sm text-[var(--text-secondary)]">
          Không có từ nào trong phiên học này
        </p>
        <button
          onClick={onBack}
          className="ui-btn-primary h-9 px-4 rounded-lg text-sm font-medium cursor-pointer"
        >
          Quay lại
        </button>
      </div>
    );
  }

  if (phase === 'checkpoint_quiz') {
    const startNum = chunkIndex * checkpointSize + 1;
    const endNum = startNum + currentChunk.length - 1;
    const hasNextChunk = chunkIndex + 1 < chunks.length;
    const nextChunkCount = hasNextChunk ? chunks[chunkIndex + 1].length : 0;

    return (
      <PostStudyQuiz
        title={`${title} · Ôn tập từ ${startNum}–${endNum}`}
        words={currentChunk}
        checkpointBadge={`Chặng ${chunkIndex + 1}/${chunks.length} · Ôn ${currentChunk.length} từ vừa học`}
        continueLabel={
          hasNextChunk
            ? `Tiếp tục học ${nextChunkCount} từ tiếp theo (Chặng ${chunkIndex + 2}/${chunks.length})`
            : `Hoàn tất toàn bộ ${words.length} từ`
        }
        onContinueNextChunk={() => {
          if (hasNextChunk) {
            setChunkIndex((c) => c + 1);
            setCardIndex(0);
            setFlipped(false);
            setPhase('flashcard');
          } else {
            setPhase('all_done');
          }
        }}
        onBack={() => {
          stopSpeaking();
          onBack();
        }}
      />
    );
  }

  if (phase === 'all_done') {
    return (
      <div className="max-w-xl mx-auto ui-card rounded-2xl p-6 sm:p-8 text-center space-y-6">
        <div className="w-12 h-12 mx-auto rounded-xl bg-[var(--positive-soft)] text-[var(--positive)] flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-medium text-[var(--text-primary)]">
            Hoàn thành trọn vẹn {words.length} từ
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {title} · Đã học qua {chunks.length} chặng kèm kiểm tra xen kẽ từng 10 từ.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl p-3 bg-[var(--negative-soft)] border border-[var(--border-hairline)]">
            <div className="text-xs text-[var(--negative)]">Chưa nhớ</div>
            <div className="text-xl font-medium font-mono tabular-nums text-[var(--negative)] mt-1">
              {sessionRatings.again}
            </div>
          </div>
          <div className="rounded-xl p-3 bg-[var(--warning-soft)] border border-[var(--border-hairline)]">
            <div className="text-xs text-[var(--warning)]">Còn phân vân</div>
            <div className="text-xl font-medium font-mono tabular-nums text-[var(--warning)] mt-1">
              {sessionRatings.hard}
            </div>
          </div>
          <div className="rounded-xl p-3 bg-[var(--positive-soft)] border border-[var(--border-hairline)]">
            <div className="text-xs text-[var(--positive)]">Đã thuộc</div>
            <div className="text-xl font-medium font-mono tabular-nums text-[var(--positive)] mt-1">
              {sessionRatings.good}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={() => {
              setChunkIndex(0);
              setCardIndex(0);
              setFlipped(false);
              setPhase('flashcard');
              setSessionRatings({ again: 0, hard: 0, good: 0 });
            }}
            className="ui-btn-secondary h-9 inline-flex items-center gap-1.5 px-4 rounded-lg text-xs sm:text-sm font-medium cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Học lại từ đầu
          </button>
          <button
            onClick={onBack}
            className="ui-btn-primary h-9 inline-flex items-center gap-1.5 px-4 rounded-lg text-xs sm:text-sm font-medium cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Về danh sách chủ đề
          </button>
        </div>
      </div>
    );
  }

  const isBookmarked = Boolean(cardProgress?.bookmarked);
  const chunkRatio = (cardIndex + 1) / currentChunk.length;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={() => {
            stopSpeaking();
            onBack();
          }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {title}
        </button>

        {/* TTS Quick Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => updateSettings({ autoSpeak: !state.settings.autoSpeak })}
            title="Bật/tắt tự phát âm khi mở thẻ mới"
            className={`h-8 inline-flex items-center gap-1.5 px-2.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
              state.settings.autoSpeak
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
            }`}
          >
            {state.settings.autoSpeak ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            Tự đọc: {state.settings.autoSpeak ? 'Bật' : 'Tắt'}
          </button>

          <button
            onClick={() =>
              updateSettings({
                ttsAccent: state.settings.ttsAccent === 'en-US' ? 'en-GB' : 'en-US',
              })
            }
            className="ui-btn-secondary h-8 px-2.5 rounded-lg text-xs font-mono font-medium cursor-pointer"
          >
            {state.settings.ttsAccent === 'en-GB' ? 'UK' : 'US'}
          </button>

          <button
            onClick={() =>
              updateSettings({
                ttsRate: state.settings.ttsRate === 1 ? 0.75 : 1,
              })
            }
            className="ui-btn-secondary h-8 px-2.5 rounded-lg text-xs font-mono font-medium cursor-pointer"
          >
            {state.settings.ttsRate}x
          </button>
        </div>
      </div>

      {/* Chunk & Checkpoint Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span className="font-mono tabular-nums font-medium text-[var(--accent)]">
            Chặng {chunkIndex + 1}/{chunks.length} · Thẻ {cardIndex + 1}/
            {currentChunk.length}{' '}
            <span className="text-[var(--text-muted)] font-normal">
              (Tổng {globalIndex + 1}/{words.length})
            </span>
          </span>
          <span>
            {remainingInChunk > 0
              ? `Còn ${remainingInChunk} thẻ nữa đến Mini-Quiz`
              : 'Thẻ cuối chặng · Xong thẻ này ôn tập ngay'}
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-[var(--bg-raised)] overflow-hidden">
          <div
            className="h-full w-full bg-[var(--accent)] transition-transform duration-300 ease-[var(--ease-out)] origin-left"
            style={{ transform: `scaleX(${chunkRatio})` }}
          />
        </div>
      </div>

      {!ttsAvailable && (
        <div className="text-xs text-[var(--warning)] bg-[var(--warning-soft)] border border-[var(--border-hairline)] rounded-lg px-3 py-2">
          Trình duyệt hiện tại chưa hỗ trợ Web Speech API phát âm tự động
        </div>
      )}

      {/* Tactile 3D Flip Study Card (Moment 1) */}
      <div className="perspective-1000">
        <div
          onClick={() => setFlipped((f) => !f)}
          className={`relative w-full min-h-[340px] sm:min-h-[360px] transition-transform duration-500 transform-style-3d cursor-pointer ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Front Face */}
          <div className="ui-card absolute inset-0 backface-hidden rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)]">
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                  {currentWord.level}
                </span>
                <span className="px-2 py-0.5 rounded bg-[var(--bg-raised)] text-[var(--text-secondary)]">
                  {currentWord.pos}
                </span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleBookmark(currentWord.id);
                }}
                title="Đánh dấu từ hay quên"
                className="w-8 h-8 rounded-lg hover:bg-[var(--bg-raised)] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <Star
                  className={`w-4 h-4 ${
                    isBookmarked
                      ? 'fill-[var(--warning)] text-[var(--warning)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                />
              </button>
            </div>

            <div className="text-center space-y-3 my-auto">
              <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] tracking-tight">
                {currentWord.word}
              </h2>
              <div className="font-mono text-base text-[var(--text-muted)]">
                {currentWord.ipa}
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakCurrentWord();
                  }}
                  className="ui-btn-secondary h-9 inline-flex items-center gap-2 px-4 rounded-lg text-sm font-medium cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[var(--accent)]" />
                  <span>Phát âm</span>
                  <kbd className="ui-keycap">R</kbd>
                </button>
              </div>
            </div>

            <div className="text-center text-xs text-[var(--text-muted)] flex items-center justify-center gap-1.5">
              <span>Bấm vào thẻ hoặc</span>
              <kbd className="ui-keycap">Space</kbd>
              <span>để lật xem nghĩa</span>
            </div>
          </div>

          {/* Back Face */}
          <div className="ui-card absolute inset-0 backface-hidden rotate-y-180 rounded-2xl p-6 sm:p-8 flex flex-col justify-between overflow-y-auto border-[var(--border-strong)]">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-semibold text-[var(--text-primary)]">
                  {currentWord.word}
                </span>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {currentWord.ipa}
                </span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  speakCurrentWord();
                }}
                className="ui-btn-secondary w-8 h-8 rounded-lg inline-flex items-center justify-center text-[var(--accent)] cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 my-auto py-3">
              <div>
                <div className="text-xs font-medium text-[var(--text-muted)] mb-1">
                  Nghĩa tiếng Việt
                </div>
                <div className="text-xl font-semibold text-[var(--accent)]">
                  {currentWord.meaning}
                </div>
              </div>

              <div className="ui-raised rounded-xl p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    Ví dụ ngữ cảnh VSTEP
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakCurrentExample();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Đọc câu
                  </button>
                </div>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  “{currentWord.example}”
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {currentWord.exampleVi}
                </p>
              </div>

              {currentWord.collocations.length > 0 && (
                <div>
                  <div className="text-xs font-medium text-[var(--text-muted)] mb-1.5">
                    Cụm từ ăn điểm (Collocations)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {currentWord.collocations.map((col) => (
                      <span
                        key={col}
                        className="px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--bg-raised)] text-[var(--text-secondary)] border border-[var(--border-hairline)]"
                      >
                        {col}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="text-center text-xs text-[var(--text-muted)]">
              Chọn mức độ ghi nhớ bên dưới để chuyển thẻ tiếp theo
            </div>
          </div>
        </div>
      </div>

      {/* SRS Rating Buttons */}
      <div className="grid grid-cols-3 gap-3">
        <button
          onClick={() => handleRate('again')}
          className="ui-card rounded-xl p-3 hover:border-[var(--negative)] hover:bg-[var(--negative-soft)] text-center transition-colors cursor-pointer"
        >
          <div className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-[var(--negative)]">
            <kbd className="ui-keycap">1</kbd>
            <span>Chưa nhớ</span>
          </div>
          <div className="text-xs font-mono text-[var(--text-muted)] mt-1">
            {getNextIntervalLabel(cardProgress, 'again')}
          </div>
        </button>

        <button
          onClick={() => handleRate('hard')}
          className="ui-card rounded-xl p-3 hover:border-[var(--warning)] hover:bg-[var(--warning-soft)] text-center transition-colors cursor-pointer"
        >
          <div className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-[var(--warning)]">
            <kbd className="ui-keycap">2</kbd>
            <span>Còn phân vân</span>
          </div>
          <div className="text-xs font-mono text-[var(--text-muted)] mt-1">
            {getNextIntervalLabel(cardProgress, 'hard')}
          </div>
        </button>

        <button
          onClick={() => handleRate('good')}
          className="ui-card rounded-xl p-3 hover:border-[var(--positive)] hover:bg-[var(--positive-soft)] text-center transition-colors cursor-pointer"
        >
          <div className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-[var(--positive)]">
            <kbd className="ui-keycap">3</kbd>
            <span>Đã thuộc</span>
          </div>
          <div className="text-xs font-mono text-[var(--text-muted)] mt-1">
            {getNextIntervalLabel(cardProgress, 'good')}
          </div>
        </button>
      </div>

      {/* Shortcut hint */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[var(--text-muted)] pt-1">
        <span className="inline-flex items-center gap-1.5">
          <Keyboard className="w-3.5 h-3.5" />
          Phím tắt
        </span>
        <span className="inline-flex items-center gap-1.5">
          <kbd className="ui-keycap">Space</kbd>
          Lật thẻ
        </span>
        <span className="inline-flex items-center gap-1.5">
          <kbd className="ui-keycap">R</kbd>
          Nghe lại
        </span>
        <span className="inline-flex items-center gap-1.5">
          <kbd className="ui-keycap">1</kbd>
          <kbd className="ui-keycap">2</kbd>
          <kbd className="ui-keycap">3</kbd>
          Đánh giá
        </span>
      </div>
    </div>
  );
};
