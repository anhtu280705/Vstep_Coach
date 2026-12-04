import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Lightbulb,
  RotateCcw,
  StickyNote,
  XCircle,
} from 'lucide-react';
import { GRAMMAR_TOPICS } from '../../data/grammarData';
import { useApp } from '../../context/AppContext';
import { SpeakingVocabPractice } from './SpeakingVocabPractice';

export const GrammarView: React.FC = () => {
  const {
    state,
    deepLink,
    clearDeepLink,
    saveGrammarAttempt,
    saveGrammarNote,
    toggleGrammarCompleted,
  } = useApp();

  const [selectedId, setSelectedId] = useState<string>(GRAMMAR_TOPICS[0].id);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (deepLink && deepLink.tab === 'grammar') {
      if (deepLink.itemId && GRAMMAR_TOPICS.some((g) => g.id === deepLink.itemId)) {
        setSelectedId(deepLink.itemId);
        setQuizAnswers({});
        setSubmitted(false);
      }
      clearDeepLink();
    }
  }, [deepLink, clearDeepLink]);

  const topic = GRAMMAR_TOPICS.find((g) => g.id === selectedId) ?? GRAMMAR_TOPICS[0];
  const progress = state.grammarProgress[topic.id];

  const handleSelectTopic = (id: string) => {
    setSelectedId(id);
    setQuizAnswers({});
    setSubmitted(false);
  };

  const handleSelectOption = (qId: string, optIndex: number) => {
    if (submitted) return;
    setQuizAnswers((prev) => ({ ...prev, [qId]: optIndex }));
  };

  const handleSubmitQuiz = () => {
    const correctCount = topic.quiz.filter(
      (q) => quizAnswers[q.id] === q.answerIndex
    ).length;
    const scorePct = Math.round((correctCount / topic.quiz.length) * 100);
    setSubmitted(true);
    saveGrammarAttempt(topic.id, scorePct);
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setSubmitted(false);
  };

  const answeredCount = topic.quiz.filter((q) => quizAnswers[q.id] !== undefined).length;
  const currentScorePct = submitted
    ? Math.round(
        (topic.quiz.filter((q) => quizAnswers[q.id] === q.answerIndex).length /
          topic.quiz.length) *
          100
      )
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="pb-5 border-b border-[var(--border-hairline)]">
        <h1 className="text-2xl sm:text-[28px] leading-tight font-semibold text-[var(--text-primary)]">
          Ngữ pháp trọng tâm VSTEP B1–B2
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          {GRAMMAR_TOPICS.length} chuyên đề trọng tâm cho bài thi Đọc, Viết &amp; Nói kèm mẫu câu Writing, luyện đặt câu Speaking và bài tập giải thích chi tiết
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Topic Selector List */}
        <div className="lg:col-span-4 space-y-2">
          {GRAMMAR_TOPICS.map((g, idx) => {
            const gp = state.grammarProgress[g.id];
            const isSelected = g.id === topic.id;
            return (
              <button
                key={g.id}
                onClick={() => handleSelectTopic(g.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'hue-green hue-border hue-bg-soft'
                    : 'ui-card hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                      <span className="text-[var(--text-muted)]">{idx + 1}</span>
                      <span
                        className={`ui-chip font-mono ${
                          g.level === 'B2' ? 'hue-blue' : 'hue-cyan'
                        }`}
                      >
                        {g.level}
                      </span>
                    </div>
                    <div className="font-semibold text-sm text-[var(--text-primary)]">
                      {g.title}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] line-clamp-1">
                      {g.subtitle}
                    </div>
                  </div>
                  <div className="shrink-0 flex flex-col items-end gap-1">
                    {gp?.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-[var(--positive)] ui-pop" />
                    ) : (
                      <Circle className="w-4 h-4 text-[var(--text-muted)]" />
                    )}
                    {gp && gp.attempts > 0 && (
                      <span className="ui-chip hue-green font-mono tabular-nums">
                        {gp.bestScore}%
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Topic Detail & Quiz */}
        <div className="lg:col-span-8 space-y-5">
          {/* Theory Card */}
          <div className="ui-card rounded-xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span
                    className={`ui-chip font-mono ${
                      topic.level === 'B2' ? 'hue-blue' : 'hue-cyan'
                    }`}
                  >
                    Mục tiêu {topic.level}
                  </span>
                  {progress && progress.attempts > 0 && (
                    <span className="font-mono tabular-nums text-[var(--text-muted)]">
                      Cao nhất {progress.bestScore}% · {progress.attempts} lần làm
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-semibold text-[var(--text-primary)] mt-1.5">
                  {topic.title}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  {topic.summary}
                </p>
              </div>

              <button
                onClick={() => toggleGrammarCompleted(topic.id)}
                className={`shrink-0 h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  progress?.completed
                    ? 'hue-green hue-bg-soft hue-text hue-border'
                    : 'ui-btn-secondary'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {progress?.completed ? 'Đã hoàn thành' : 'Đánh dấu đã học'}
              </button>
            </div>

            {topic.id === 'speaking-18-words' && (
              <div className="pb-5 border-b border-[var(--border-hairline)]">
                <SpeakingVocabPractice />
              </div>
            )}

            {/* Formulas */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Công thức cốt lõi
              </h3>
              <div className="grid grid-cols-1 gap-2.5">
                {topic.formulas.map((f) => (
                  <div key={f.label} className="ui-raised rounded-xl p-3.5 space-y-2">
                    <span className="ui-chip hue-green">{f.label}</span>
                    <div className="font-mono text-xs sm:text-sm font-semibold text-[var(--text-primary)] bg-[var(--bg-card)] px-3 py-2 rounded-lg border border-[var(--border-hairline)] border-l-[3px] border-l-[var(--hue-green)] whitespace-pre-line">
                      {f.structure}
                    </div>
                    {f.verbRule && (
                      <div className="text-xs text-[var(--text-primary)] bg-[var(--accent-soft)] border border-[var(--accent)]/25 rounded-lg px-3 py-2 leading-relaxed">
                        <span className="font-semibold text-[var(--accent)]">
                          Cách chia động từ:{' '}
                        </span>
                        {f.verbRule}
                      </div>
                    )}
                    <div className="text-xs text-[var(--text-secondary)]">
                      Ví dụ: {f.example}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Signal words + VSTEP usage */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="ui-raised rounded-xl p-4 space-y-2">
                <div className="text-xs font-semibold text-[var(--text-primary)]">
                  Dấu hiệu &amp; Quy tắc nhớ nhanh
                </div>
                <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc pl-4">
                  {topic.signalWords.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="hue-amber hue-bg-soft rounded-xl p-4 border border-[var(--border-hairline)] space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Lightbulb className="w-4 h-4 hue-text" />
                  Ứng dụng ăn điểm VSTEP
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {topic.vstepUsage}
                </p>
              </div>
            </div>

            {/* Common mistakes */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-[var(--warning)]" />
                Lỗi sai thường gặp cần tránh
              </h3>
              <div className="space-y-2">
                {topic.commonMistakes.map((m, i) => (
                  <div
                    key={i}
                    className="ui-raised rounded-xl p-3.5 space-y-2 text-xs"
                  >
                    <div className="flex items-start gap-2">
                      <span className="ui-chip hue-pink shrink-0">Sai</span>
                      <span className="line-through text-[var(--text-muted)] pt-0.5">
                        {m.wrong}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="ui-chip hue-green shrink-0">Đúng</span>
                      <span className="font-medium text-[var(--text-primary)] pt-0.5">
                        {m.right}
                      </span>
                    </div>
                    <div className="text-[var(--text-secondary)] pt-0.5">
                      → {m.reason}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Mini-Quiz */}
          <div className="ui-card rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
              <div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Bài tập vận dụng ({topic.quiz.length} câu)
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Đạt từ 65% trở lên để tự động hoàn thành chuyên đề này.
                </p>
              </div>
              {submitted && (
                <div className="flex items-center gap-2">
                  <span
                    className={`ui-chip font-mono tabular-nums ${
                      currentScorePct >= 65 ? 'hue-green' : 'hue-pink'
                    }`}
                  >
                    Kết quả: {currentScorePct}%
                  </span>
                  <button
                    onClick={handleResetQuiz}
                    className="ui-btn-secondary h-8 inline-flex items-center gap-1.5 px-3 rounded-lg text-xs font-medium cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Làm lại
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-3">
              {topic.quiz.map((q, qIdx) => {
                const picked = quizAnswers[q.id];
                return (
                  <div key={q.id} className="ui-raised rounded-xl p-4 space-y-3">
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
                            onClick={() => handleSelectOption(q.id, optIdx)}
                            className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            <span>
                              <span className="font-mono text-[var(--text-muted)] mr-1.5">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              {opt}
                            </span>
                            {submitted && isCorrect && (
                              <CheckCircle2 className="w-4 h-4 text-[var(--positive)] shrink-0 ui-pop" />
                            )}
                            {submitted && isSelected && !isCorrect && (
                              <XCircle className="w-4 h-4 text-[var(--negative)] shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {submitted && (
                      <div className="text-xs bg-[var(--bg-card)] border border-[var(--border-hairline)] rounded-lg p-3 text-[var(--text-secondary)]">
                        <span className="font-semibold text-[var(--text-primary)]">
                          Giải thích:
                        </span>{' '}
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {!submitted && (
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                  Đã chọn {answeredCount}/{topic.quiz.length} câu
                </span>
                <button
                  disabled={answeredCount < topic.quiz.length}
                  onClick={handleSubmitQuiz}
                  className="ui-btn-primary h-9 px-4 rounded-lg text-sm font-medium disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  Chấm điểm &amp; Xem giải thích
                </button>
              </div>
            )}
          </div>

          {/* Personal Note */}
          <div className="ui-card rounded-xl p-5 space-y-2.5">
            <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
              <StickyNote className="w-4 h-4 text-[var(--text-muted)]" />
              Ghi chú cá nhân cho chuyên đề này (tự động lưu)
            </label>
            <textarea
              rows={3}
              value={progress?.note ?? ''}
              onChange={(e) => saveGrammarNote(topic.id, e.target.value)}
              placeholder="Ghi lại cấu trúc hay quên hoặc câu ví dụ tự đặt"
              className="ui-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
