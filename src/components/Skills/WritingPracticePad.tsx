import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Lightbulb,
  PenLine,
  Trash2,
} from 'lucide-react';
import { WRITING_PROMPTS } from '../../data/practiceData';
import { useApp } from '../../context/AppContext';

interface WritingPracticePadProps {
  guideId: string;
  targetWords: number;
}

export const WritingPracticePad: React.FC<WritingPracticePadProps> = ({
  guideId,
  targetWords,
}) => {
  const { state, saveWritingDraft } = useApp();
  const prompts = WRITING_PROMPTS[guideId] ?? [];
  const [selectedPromptIdx, setSelectedPromptIdx] = useState(0);
  const [showOutline, setShowOutline] = useState(false);

  const activePrompt = prompts[selectedPromptIdx];
  const draftKey = activePrompt ? `${guideId}_${activePrompt.id}` : guideId;
  const legacyDraftKey =
    guideId === 'writing-task2-opinion' && activePrompt
      ? `writing-task2-cause-adv_${activePrompt.id}`
      : null;
  const text =
    state.writingDrafts[draftKey] ??
    (legacyDraftKey ? state.writingDrafts[legacyDraftKey] : undefined) ??
    state.writingDrafts[guideId] ??
    '';

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSelectedPromptIdx(0);
    setShowOutline(false);
  }, [guideId]);

  const handleChange = (val: string) => {
    saveWritingDraft(draftKey, val);
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const reachedTarget = wordCount >= targetWords;
  const pct = Math.min(100, Math.round((wordCount / targetWords) * 100));

  const handleCopy = async () => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-4">
      {/* Sample Prompts Selector */}
      {prompts.length > 0 && activePrompt && (
        <div className="ui-raised rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {prompts.map((p, idx) => {
                const shortLabel =
                  guideId === 'writing-task2-opinion' && p.title.includes(':')
                    ? p.title.split(':')[0].trim()
                    : `Đề ${idx + 1}`;
                const active = selectedPromptIdx === idx;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedPromptIdx(idx);
                      setShowOutline(false);
                    }}
                    className={`h-8 px-3 rounded-lg text-xs font-medium cursor-pointer transition-colors border ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowOutline((o) => !o)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              {showOutline ? 'Ẩn gợi ý dàn ý' : 'Xem gợi ý dàn ý & Từ vựng'}
            </button>
          </div>

          <div className="ui-card rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--accent)]">
              <FileText className="w-3.5 h-3.5" />
              {activePrompt.title}
            </div>
            <p className="text-sm text-[var(--text-primary)] leading-relaxed">
              {activePrompt.promptText}
            </p>
          </div>

          {showOutline && (
            <div className="ui-card rounded-lg p-3.5 space-y-2 text-xs">
              <div className="font-medium text-[var(--text-primary)]">
                Gợi ý dàn ý nhanh
              </div>
              <ul className="space-y-1 list-disc pl-4 text-[var(--text-secondary)]">
                {activePrompt.outlineHints.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
              <div className="pt-1 flex flex-wrap items-center gap-1.5">
                <span className="font-medium text-[var(--text-muted)]">Từ vựng gợi ý:</span>
                {activePrompt.suggestedVocab.map((v) => (
                  <span
                    key={v}
                    className="px-2 py-0.5 rounded bg-[var(--bg-raised)] text-[var(--text-primary)] font-mono text-xs"
                  >
                    {v}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Writing Pad */}
      <div className="ui-raised rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
            <PenLine className="w-4 h-4 text-[var(--accent)]" />
            Khung luyện viết thực chiến (tự động lưu nháp)
          </div>

          <span
            className={`inline-flex items-center gap-1.5 text-xs font-mono font-medium tabular-nums ${
              reachedTarget ? 'text-[var(--positive)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            {reachedTarget && <CheckCircle2 className="w-3.5 h-3.5" />}
            {wordCount} / ≥{targetWords} từ
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-[var(--bg-card)] overflow-hidden">
          <div
            className={`h-full w-full transition-transform duration-200 ease-[var(--ease-out)] origin-left ${
              reachedTarget ? 'bg-[var(--positive)]' : 'bg-[var(--accent)]'
            }`}
            style={{ transform: `scaleX(${pct / 100})` }}
          />
        </div>

        <textarea
          rows={9}
          value={text}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={`Bấm giờ phía trên và viết bài tiếng Anh tại đây (mục tiêu tối thiểu ${targetWords} từ)`}
          className="ui-input w-full px-4 py-3 text-sm leading-relaxed"
        />

        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-[var(--text-muted)]">
            {reachedTarget
              ? 'Đã đạt chuẩn độ dài tối thiểu VSTEP — rà soát lại ngữ pháp & từ nối'
              : `Cần thêm ít nhất ${targetWords - wordCount} từ để đạt chuẩn`}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!text.trim()}
              onClick={handleCopy}
              className="ui-btn-secondary h-8 inline-flex items-center gap-1.5 px-3 rounded-lg font-medium disabled:opacity-40 cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[var(--positive)]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copied ? 'Đã chép' : 'Sao chép bài'}
            </button>
            <button
              type="button"
              disabled={!text}
              onClick={() => handleChange('')}
              className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg text-[var(--negative)] hover:bg-[var(--negative-soft)] font-medium disabled:opacity-40 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Xóa nháp
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
