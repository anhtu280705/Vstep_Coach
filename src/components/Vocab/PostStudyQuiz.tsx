import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Ear,
  HelpCircle,
  Keyboard,
  Lightbulb,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VocabWord } from '../../types';
import {
  buildHintMask,
  buildQuizQuestions,
  normalizeAnswer,
  QuizQuestionItem,
} from '../../utils/quizGenerator';
import { speakText } from '../../utils/tts';
import { highlightTerm } from '../../utils/highlight';

interface PostStudyQuizProps {
  title: string;
  words: VocabWord[];
  onBack: () => void;
  checkpointBadge?: string;
  continueLabel?: string;
  onContinueNextChunk?: () => void;
}

export const PostStudyQuiz: React.FC<PostStudyQuizProps> = ({
  title,
  words,
  onBack,
  checkpointBadge,
  continueLabel,
  onContinueNextChunk,
}) => {
  const { state, allWords, recordQuizResults } = useApp();
  const allWordsRef = useRef(allWords);
  allWordsRef.current = allWords;

  const [activeWords, setActiveWords] = useState<VocabWord[]>(words);
  const [questions, setQuestions] = useState<QuizQuestionItem[]>(() =>
    buildQuizQuestions(words, allWords)
  );
  const [currentIndex, setCurrentIndex] = useState(0);

  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [typedInput, setTypedInput] = useState('');
  const [typeSubmitted, setTypeSubmitted] = useState(false);
  const [typeCorrect, setTypeCorrect] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);

  const [answers, setAnswers] = useState<{ wordId: string; isCorrect: boolean }[]>([]);
  const [finished, setFinished] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const currentQ = questions[currentIndex];
  const isAnswered =
    currentQ?.kind === 'type' ? typeSubmitted : selectedWordId !== null;

  useEffect(() => {
    setActiveWords(words);
    setQuestions(buildQuizQuestions(words, allWordsRef.current));
    setCurrentIndex(0);
    setSelectedWordId(null);
    setTypedInput('');
    setTypeSubmitted(false);
    setTypeCorrect(false);
    setHintLevel(0);
    setAnswers([]);
    setFinished(false);
  }, [words]);

  useEffect(() => {
    if (!finished && currentQ) {
      if (
        currentQ.kind === 'listen' ||
        (currentQ.kind === 'meaning' && state.settings.autoSpeak)
      ) {
        speakText(currentQ.wordObj.word, {
          accent: state.settings.ttsAccent,
          rate: state.settings.ttsRate,
        });
      }
      if (currentQ.kind === 'type') {
        setTimeout(() => inputRef.current?.focus(), 60);
      }
    }
  }, [
    currentIndex,
    finished,
    currentQ,
    state.settings.autoSpeak,
    state.settings.ttsAccent,
    state.settings.ttsRate,
  ]);

  const handleSelectOption = (optionWordId: string) => {
    if (selectedWordId !== null || !currentQ) return;
    setSelectedWordId(optionWordId);
    const isCorrect = optionWordId === currentQ.correctWordId;
    setAnswers((prev) => [...prev, { wordId: currentQ.wordObj.id, isCorrect }]);

    speakText(currentQ.wordObj.word, {
      accent: state.settings.ttsAccent,
      rate: state.settings.ttsRate,
    });
  };

  const handleCheckTyped = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (typeSubmitted || !currentQ) return;
    const isCorrect =
      normalizeAnswer(typedInput) === normalizeAnswer(currentQ.wordObj.word);
    setTypeSubmitted(true);
    setTypeCorrect(isCorrect);
    setAnswers((prev) => [...prev, { wordId: currentQ.wordObj.id, isCorrect }]);

    speakText(currentQ.wordObj.word, {
      accent: state.settings.ttsAccent,
      rate: state.settings.ttsRate,
    });
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedWordId(null);
      setTypedInput('');
      setTypeSubmitted(false);
      setTypeCorrect(false);
      setHintLevel(0);
    } else {
      recordQuizResults(answers);
      setFinished(true);
    }
  };

  const keyHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyHandlerRef.current = (e: KeyboardEvent) => {
    if (e.repeat) return;

    if (finished) {
      if (e.key === 'Enter' && onContinueNextChunk) {
        e.preventDefault();
        onContinueNextChunk();
      }
      return;
    }

    if (!currentQ) return;

    if (e.key === 'Enter' && isAnswered) {
      e.preventDefault();
      handleNext();
      return;
    }

    if (!isAnswered && currentQ.kind !== 'type') {
      if (['1', '2', '3', '4'].includes(e.key)) {
        const opt = currentQ.options[Number(e.key) - 1];
        if (opt) {
          e.preventDefault();
          handleSelectOption(opt.wordId);
        }
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        speakText(currentQ.wordObj.word, {
          accent: state.settings.ttsAccent,
          rate: state.settings.ttsRate,
        });
      }
    }
  };

  useEffect(() => {
    const listener = (e: KeyboardEvent) => keyHandlerRef.current(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  const wrongWords = useMemo(() => {
    const wrongIds = new Set(answers.filter((a) => !a.isCorrect).map((a) => a.wordId));
    return activeWords.filter((w) => wrongIds.has(w.id));
  }, [answers, activeWords]);

  const handleRetryWrong = () => {
    if (wrongWords.length === 0) return;
    setActiveWords(wrongWords);
    setQuestions(buildQuizQuestions(wrongWords, allWordsRef.current));
    setCurrentIndex(0);
    setSelectedWordId(null);
    setTypedInput('');
    setTypeSubmitted(false);
    setTypeCorrect(false);
    setHintLevel(0);
    setAnswers([]);
    setFinished(false);
  };

  const handleRetryAll = () => {
    setQuestions(buildQuizQuestions(activeWords, allWordsRef.current));
    setCurrentIndex(0);
    setSelectedWordId(null);
    setTypedInput('');
    setTypeSubmitted(false);
    setTypeCorrect(false);
    setHintLevel(0);
    setAnswers([]);
    setFinished(false);
  };

  if (questions.length === 0) {
    return (
      <div className="ui-card rounded-xl p-6 text-center space-y-3">
        <p className="text-sm text-[var(--text-secondary)]">
          Chưa đủ từ để tạo bài kiểm tra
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

  if (finished) {
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const scorePct = Math.round((correctCount / questions.length) * 100);
    const scoreHue =
      scorePct >= 80 ? 'hue-green' : scorePct >= 50 ? 'hue-amber' : 'hue-pink';
    const feedbackLine =
      scorePct >= 80
        ? 'Xuất sắc — nhớ rất chắc'
        : scorePct >= 50
        ? 'Khá tốt — ôn lại vài từ sai là chắc'
        : 'Ôn lại các từ sai ngay để không quên';

    return (
      <div className="max-w-2xl mx-auto ui-card rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          {checkpointBadge && (
            <div className="ui-chip hue-accent mx-auto">{checkpointBadge}</div>
          )}
          <div className={`ui-tile ${scoreHue} !w-12 !h-12 mx-auto`}>
            <Award className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">
            {onContinueNextChunk
              ? `Hoàn thành ôn tập ${activeWords.length} từ vừa học`
              : 'Hoàn thành bài ôn tập'}
          </h2>
          <p className="text-sm text-[var(--text-primary)] font-medium">{feedbackLine}</p>
          <p className="text-xs text-[var(--text-secondary)]">
            {title} · Trạng thái từng từ đã lưu tự động vào lịch ôn SRS.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className={`${scoreHue} hue-bg-soft rounded-xl p-3 border border-[var(--border-hairline)]`}>
            <div className="text-xs hue-text">Điểm số</div>
            <div className="text-3xl font-semibold font-mono tabular-nums hue-text mt-1">
              {scorePct}%
            </div>
          </div>
          <div className="hue-green hue-bg-soft rounded-xl p-3 border border-[var(--border-hairline)]">
            <div className="text-xs hue-text">Trả lời đúng</div>
            <div className="text-3xl font-semibold font-mono tabular-nums hue-text mt-1">
              {correctCount}
            </div>
          </div>
          <div className="hue-pink hue-bg-soft rounded-xl p-3 border border-[var(--border-hairline)]">
            <div className="text-xs hue-text">Cần xem lại</div>
            <div className="text-3xl font-semibold font-mono tabular-nums hue-text mt-1">
              {wrongWords.length}
            </div>
          </div>
        </div>

        {wrongWords.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Các từ làm sai trong chặng này
            </h3>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {wrongWords.map((w) => (
                <div
                  key={w.id}
                  className="hue-pink hue-bg-soft flex items-center justify-between gap-3 p-3 rounded-lg border border-[var(--border-hairline)]"
                >
                  <div>
                    <div className="font-semibold text-sm text-[var(--text-primary)]">
                      {w.word}{' '}
                      <span className="font-mono text-xs font-normal text-[var(--text-muted)]">
                        {w.ipa}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {w.meaning}
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      speakText(w.word, {
                        accent: state.settings.ttsAccent,
                        rate: state.settings.ttsRate,
                      })
                    }
                    className="ui-btn-secondary w-8 h-8 rounded-lg inline-flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {onContinueNextChunk && (
          <button
            onClick={onContinueNextChunk}
            className="ui-btn-primary w-full h-11 inline-flex items-center justify-center gap-2 px-5 rounded-xl font-medium text-sm cursor-pointer"
          >
            {continueLabel ?? 'Tiếp tục học 10 từ tiếp theo'}
            <ArrowRight className="w-4 h-4" />
          </button>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            onClick={onBack}
            className="ui-btn-secondary h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg text-xs sm:text-sm font-medium cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Về danh sách chủ đề
          </button>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleRetryAll}
              className="ui-btn-secondary h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg text-xs sm:text-sm font-medium cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Ôn lại chặng này
            </button>
            {wrongWords.length > 0 && (
              <button
                onClick={handleRetryWrong}
                className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-[var(--negative)] text-white text-xs sm:text-sm font-medium cursor-pointer"
              >
                Ôn lại {wrongWords.length} từ sai
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const kindBadge =
    currentQ.kind === 'meaning'
      ? { label: 'Chọn nghĩa đúng', icon: <HelpCircle /> }
      : currentQ.kind === 'word'
      ? { label: 'Chọn từ đúng nghĩa', icon: <HelpCircle /> }
      : currentQ.kind === 'type'
      ? { label: 'Điền từ đúng nghĩa', icon: <Keyboard /> }
      : { label: 'Nghe và chọn từ', icon: <Ear /> };

  const progressRatio = (currentIndex + (isAnswered ? 1 : 0)) / questions.length;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Thoát
        </button>

        <div className="flex items-center gap-3 text-xs">
          {checkpointBadge && (
            <span className="ui-chip hue-accent">{checkpointBadge}</span>
          )}
          <span className="font-mono tabular-nums text-[var(--text-muted)]">
            Câu {currentIndex + 1}/{questions.length}
          </span>
        </div>
      </div>

      {/* Progress */}
      <div className="w-full h-1.5 rounded-full bg-[var(--bg-raised)] overflow-hidden">
        <div
          className="h-full w-full bg-[var(--accent)] transition-transform duration-300 ease-[var(--ease-out)] origin-left"
          style={{ transform: `scaleX(${progressRatio})` }}
        />
      </div>

      {/* Question Card */}
      <div className="ui-card rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <span className="ui-chip hue-blue">
            {kindBadge.icon}
            {kindBadge.label}
          </span>
          <button
            type="button"
            onClick={() =>
              speakText(currentQ.wordObj.word, {
                accent: state.settings.ttsAccent,
                rate: state.settings.ttsRate,
              })
            }
            className="ui-btn-secondary h-8 inline-flex items-center gap-2 px-3 rounded-lg text-xs font-medium cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Nghe</span>
            <kbd className="ui-keycap">R</kbd>
          </button>
        </div>

        <div className="text-center py-2 space-y-2">
          {currentQ.kind === 'listen' && (
            <button
              type="button"
              onClick={() =>
                speakText(currentQ.wordObj.word, {
                  accent: state.settings.ttsAccent,
                  rate: state.settings.ttsRate,
                })
              }
              className="ui-btn-primary w-14 h-14 mx-auto rounded-full flex items-center justify-center cursor-pointer mb-2"
            >
              <Volume2 className="w-6 h-6" />
            </button>
          )}
          <h3 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-snug">
            {currentQ.promptTitle}
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">{currentQ.promptSub}</p>
        </div>

        {/* TYPING MODE */}
        {currentQ.kind === 'type' ? (
          <form onSubmit={handleCheckTyped} className="space-y-4">
            {currentQ.maskedSentence && (
              <div className="ui-raised rounded-xl p-3.5 text-xs sm:text-sm text-[var(--text-secondary)] space-y-1">
                <div className="text-xs font-medium text-[var(--text-muted)]">
                  Ngữ cảnh câu ví dụ
                </div>
                <p className="font-medium text-[var(--text-primary)]">
                  “{currentQ.maskedSentence}”
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="ui-chip hue-blue font-mono">
                Gợi ý: {buildHintMask(currentQ.wordObj.word, hintLevel)} (
                {currentQ.wordObj.word.length} ký tự)
              </span>
              {!typeSubmitted && hintLevel < 2 && (
                <button
                  type="button"
                  onClick={() => setHintLevel((h) => h + 1)}
                  className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--accent)] font-medium cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  Mở thêm gợi ý
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                ref={inputRef}
                type="text"
                disabled={typeSubmitted}
                value={typedInput}
                onChange={(e) => setTypedInput(e.target.value)}
                placeholder="Nhập từ tiếng Anh rồi nhấn Enter"
                autoComplete="off"
                spellCheck={false}
                className={`ui-input flex-1 h-11 px-4 text-base font-medium ${
                  typeSubmitted
                    ? typeCorrect
                      ? '!border-[var(--positive)] !bg-[var(--positive-soft)] text-[var(--positive)]'
                      : '!border-[var(--negative)] !bg-[var(--negative-soft)] text-[var(--negative)]'
                    : ''
                }`}
              />
              {!typeSubmitted && (
                <button
                  type="submit"
                  className="ui-btn-primary h-11 px-5 rounded-lg text-sm font-medium cursor-pointer shrink-0"
                >
                  Kiểm tra
                </button>
              )}
            </div>

            {typeSubmitted && (
              <div
                className={`rounded-xl p-3.5 border text-sm flex items-center gap-2.5 ${
                  typeCorrect
                    ? 'border-[var(--positive)] bg-[var(--positive-soft)] text-[var(--positive)]'
                    : 'border-[var(--negative)] bg-[var(--negative-soft)] text-[var(--negative)]'
                }`}
              >
                {typeCorrect ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 ui-pop" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0" />
                )}
                <div>
                  {typeCorrect ? (
                    <span className="ui-chip hue-green">Chính xác</span>
                  ) : (
                    <span>
                      Đáp án đúng:{' '}
                      <strong className="font-mono text-base font-semibold">
                        {currentQ.wordObj.word}
                      </strong>{' '}
                      <span className="opacity-80 font-mono text-xs">
                        {currentQ.wordObj.ipa}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            )}
          </form>
        ) : (
          /* MULTIPLE CHOICE MODES */
          <div className="grid grid-cols-1 gap-2">
            {currentQ.options.map((opt, i) => {
              const isPicked = selectedWordId === opt.wordId;
              const isCorrectOpt = opt.wordId === currentQ.correctWordId;

              let btnStyle =
                'border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)] text-[var(--text-primary)]';
              if (selectedWordId !== null) {
                if (isCorrectOpt) {
                  btnStyle =
                    'border-[var(--positive)] bg-[var(--positive-soft)] text-[var(--text-primary)]';
                } else if (isPicked) {
                  btnStyle =
                    'border-[var(--negative)] bg-[var(--negative-soft)] text-[var(--text-primary)]';
                } else {
                  btnStyle =
                    'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-muted)]';
                }
              }

              return (
                <button
                  key={opt.wordId + '-' + i}
                  disabled={selectedWordId !== null}
                  onClick={() => handleSelectOption(opt.wordId)}
                  className={`w-full text-left px-4 py-3 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${btnStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <kbd className="ui-keycap shrink-0">{i + 1}</kbd>
                    <div>
                      <div className="font-medium text-sm">{opt.label}</div>
                      {opt.sub && (
                        <div className="text-xs text-[var(--text-muted)] font-mono">
                          {opt.sub}
                        </div>
                      )}
                    </div>
                  </div>
                  {selectedWordId !== null && isCorrectOpt && (
                    <CheckCircle2 className="w-4 h-4 text-[var(--positive)] shrink-0 ui-pop" />
                  )}
                  {selectedWordId !== null && isPicked && !isCorrectOpt && (
                    <XCircle className="w-4 h-4 text-[var(--negative)] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Feedback & Next */}
        {isAnswered && (
          <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-[var(--text-secondary)] space-y-1">
              <div>
                <span className="font-semibold text-[var(--text-primary)]">
                  {currentQ.wordObj.word}
                </span>{' '}
                ({currentQ.wordObj.pos}): {currentQ.wordObj.meaning}
              </div>
              <div className="text-[var(--text-secondary)]">
                {highlightTerm(currentQ.wordObj.example, currentQ.wordObj.word)}
              </div>
            </div>
            <button
              onClick={handleNext}
              className="ui-btn-primary h-9 shrink-0 inline-flex items-center justify-center gap-2 px-4 rounded-lg text-xs sm:text-sm font-medium cursor-pointer"
            >
              <span>
                {currentIndex + 1 < questions.length ? 'Câu tiếp theo' : 'Xem kết quả'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
