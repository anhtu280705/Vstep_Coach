import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Play,
  RotateCcw,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LISTENING_PRACTICE } from '../../data/practiceData';
import { speakText, stopSpeaking } from '../../utils/tts';

interface ListeningPracticeProps {
  guideId: string;
}

export const ListeningPractice: React.FC<ListeningPracticeProps> = ({ guideId }) => {
  const { state } = useApp();
  const sections = LISTENING_PRACTICE[guideId] ?? [];

  const [examMode, setExamMode] = useState(false);
  const [playedOnce, setPlayedOnce] = useState<Record<string, boolean>>({});
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showTranscript, setShowTranscript] = useState<Record<string, boolean>>({});

  useEffect(() => {
    stopSpeaking();
    setPlayingId(null);
    setPlayedOnce({});
    setAnswers({});
    setSubmitted(false);
    setShowTranscript({});
  }, [guideId]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  if (sections.length === 0) {
    return null;
  }

  const allQuestions = sections.flatMap((s) => s.questions);
  const answeredCount = allQuestions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = submitted
    ? allQuestions.filter((q) => answers[q.id] === q.answerIndex).length
    : 0;
  const scorePct = submitted
    ? Math.round((correctCount / allQuestions.length) * 100)
    : 0;

  const handlePlayAudio = (secId: string, text: string) => {
    if (examMode && playedOnce[secId]) return;
    setPlayingId(secId);
    setPlayedOnce((prev) => ({ ...prev, [secId]: true }));
    speakText(text, {
      accent: state.settings.ttsAccent,
      rate: state.settings.ttsRate,
      onEnd: () => setPlayingId(null),
      onError: () => setPlayingId(null),
    });
  };

  const handleStopAudio = () => {
    stopSpeaking();
    setPlayingId(null);
  };

  const handleReset = () => {
    handleStopAudio();
    setPlayedOnce({});
    setAnswers({});
    setSubmitted(false);
    setShowTranscript({});
  };

  return (
    <div className="space-y-4">
      {/* Control Banner */}
      <div className="ui-raised rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
            <Headphones className="w-4 h-4 text-[var(--accent)]" />
            Bài nghe thực hành ({allQuestions.length} câu hỏi)
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Bấm Phát âm thanh (giọng {state.settings.ttsAccent}, tốc độ {state.settings.ttsRate}x) để nghe và chọn đáp án.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setExamMode(false)}
            className={`h-8 px-3 rounded-lg text-xs font-medium cursor-pointer border transition-colors ${
              !examMode
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
            }`}
          >
            Luyện tập (Nghe lại)
          </button>
          <button
            type="button"
            onClick={() => {
              setExamMode(true);
              handleReset();
            }}
            className={`h-8 px-3 rounded-lg text-xs font-medium cursor-pointer border transition-colors ${
              examMode
                ? 'border-[var(--warning)] bg-[var(--warning-soft)] text-[var(--warning)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
            }`}
          >
            Thi thật (Nghe 1 lần)
          </button>
        </div>
      </div>

      {/* Sections */}
      {sections.map((sec) => {
        const isPlaying = playingId === sec.id;
        const lockedByExam = examMode && Boolean(playedOnce[sec.id]) && !isPlaying;
        const transcriptVisible = Boolean(showTranscript[sec.id]);

        return (
          <div key={sec.id} className="ui-raised rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
              <h3 className="font-medium text-sm text-[var(--text-primary)]">
                {sec.title}
              </h3>

              <div className="flex items-center gap-2">
                {isPlaying ? (
                  <button
                    type="button"
                    onClick={handleStopAudio}
                    className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg bg-[var(--negative)] text-white text-xs font-medium cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5" />
                    Dừng phát
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={lockedByExam}
                    onClick={() => handlePlayAudio(sec.id, sec.speakerText)}
                    className="ui-btn-primary h-8 inline-flex items-center gap-1.5 px-3 rounded-lg disabled:opacity-50 text-xs font-medium cursor-pointer disabled:cursor-not-allowed"
                  >
                    {playedOnce[sec.id] ? (
                      <Volume2 className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                    {lockedByExam
                      ? 'Đã phát 1 lần'
                      : playedOnce[sec.id]
                      ? 'Nghe lại'
                      : 'Phát âm thanh'}
                  </button>
                )}

                {(!examMode || submitted) && (
                  <button
                    type="button"
                    onClick={() =>
                      setShowTranscript((prev) => ({
                        ...prev,
                        [sec.id]: !prev[sec.id],
                      }))
                    }
                    className="ui-btn-secondary h-8 inline-flex items-center gap-1.5 px-3 rounded-lg text-xs font-medium cursor-pointer"
                  >
                    {transcriptVisible ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        Ẩn lời thoại
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        Lời thoại
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {transcriptVisible && (
              <div className="ui-card rounded-lg p-3.5 text-xs sm:text-sm text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed">
                <div className="text-xs font-medium text-[var(--text-muted)] mb-1">
                  Transcript (Lời thoại trong băng)
                </div>
                {sec.transcriptDisplay}
              </div>
            )}

            <div className="space-y-3">
              {sec.questions.map((q, qIdx) => {
                const picked = answers[q.id];
                return (
                  <div key={q.id} className="ui-card rounded-xl p-4 space-y-2.5">
                    <div className="text-sm font-medium text-[var(--text-primary)]">
                      Câu {qIdx + 1}: {q.question}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = picked === optIdx;
                        const isCorrect = optIdx === q.answerIndex;
                        let cls =
                          'border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-[var(--border-strong)] text-[var(--text-primary)]';
                        if (submitted) {
                          if (isCorrect) {
                            cls =
                              'border-[var(--positive)] bg-[var(--positive-soft)] text-[var(--text-primary)]';
                          } else if (isSelected) {
                            cls =
                              'border-[var(--negative)] bg-[var(--negative-soft)] text-[var(--text-primary)]';
                          } else {
                            cls =
                              'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-muted)]';
                          }
                        } else if (isSelected) {
                          cls =
                            'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]';
                        }

                        return (
                          <button
                            key={optIdx}
                            disabled={submitted}
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                            }
                            className={`text-left px-3 py-2.5 rounded-lg border text-xs sm:text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            <span>
                              <span className="font-mono text-[var(--text-muted)] mr-1.5">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              {opt}
                            </span>
                            {submitted && isCorrect && (
                              <CheckCircle2 className="w-4 h-4 text-[var(--positive)] shrink-0" />
                            )}
                            {submitted && isSelected && !isCorrect && (
                              <XCircle className="w-4 h-4 text-[var(--negative)] shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {submitted && (
                      <div className="ui-raised text-xs rounded-lg p-2.5 text-[var(--text-secondary)]">
                        <span className="font-medium text-[var(--text-primary)]">
                          Giải thích:
                        </span>{' '}
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Submit / Score Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {!submitted ? (
          <>
            <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
              Đã chọn {answeredCount}/{allQuestions.length} câu
            </span>
            <button
              disabled={answeredCount < allQuestions.length}
              onClick={() => setSubmitted(true)}
              className="ui-btn-primary h-9 px-4 rounded-lg disabled:opacity-50 text-sm font-medium cursor-pointer disabled:cursor-not-allowed"
            >
              Nộp bài &amp; Chấm điểm
            </button>
          </>
        ) : (
          <>
            <span
              className={`font-mono text-xs font-medium tabular-nums ${
                scorePct >= 60 ? 'text-[var(--positive)]' : 'text-[var(--negative)]'
              }`}
            >
              Kết quả: {correctCount}/{allQuestions.length} câu đúng ({scorePct}%)
            </span>
            <button
              onClick={handleReset}
              className="ui-btn-secondary h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg text-xs font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Làm lại bài nghe
            </button>
          </>
        )}
      </div>
    </div>
  );
};
