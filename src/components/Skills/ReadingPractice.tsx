import React, { useEffect, useState } from 'react';
import { BookOpenCheck, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { READING_PRACTICE } from '../../data/practiceData';

interface ReadingPracticeProps {
  guideId: string;
}

export const ReadingPractice: React.FC<ReadingPracticeProps> = ({ guideId }) => {
  const passage = READING_PRACTICE[guideId];
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
  }, [guideId]);

  if (!passage) return null;

  const answeredCount = passage.questions.filter(
    (q) => answers[q.id] !== undefined
  ).length;
  const correctCount = submitted
    ? passage.questions.filter((q) => answers[q.id] === q.answerIndex).length
    : 0;
  const scorePct = submitted
    ? Math.round((correctCount / passage.questions.length) * 100)
    : 0;

  return (
    <div className="space-y-4">
      {/* Passage Card */}
      <div className="ui-raised rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
            <BookOpenCheck className="w-4 h-4 text-[var(--accent)]" />
            {passage.title}
          </div>
          <span className="text-xs font-mono text-[var(--text-muted)]">
            {passage.topicTag}
          </span>
        </div>

        <div className="space-y-3 text-sm text-[var(--text-primary)] leading-relaxed">
          {passage.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-3">
        {passage.questions.map((q, qIdx) => {
          const picked = answers[q.id];
          return (
            <div key={q.id} className="ui-card rounded-xl p-4 space-y-3">
              <div className="text-sm font-medium text-[var(--text-primary)]">
                Câu {qIdx + 1}: {q.question}
              </div>

              <div className="grid grid-cols-1 gap-2">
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
                      className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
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
                <div className="ui-raised text-xs rounded-lg p-3 text-[var(--text-secondary)]">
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

      {/* Submit / Score Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {!submitted ? (
          <>
            <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
              Đã chọn {answeredCount}/{passage.questions.length} câu
            </span>
            <button
              disabled={answeredCount < passage.questions.length}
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
              Kết quả: {correctCount}/{passage.questions.length} câu đúng ({scorePct}%)
            </span>
            <button
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
              }}
              className="ui-btn-secondary h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg text-xs font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Làm lại bài đọc
            </button>
          </>
        )}
      </div>
    </div>
  );
};
