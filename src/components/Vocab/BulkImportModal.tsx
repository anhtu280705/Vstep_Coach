import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { VOCAB_TOPICS } from '../../data/vocabData';
import { VocabLevel, VocabWord } from '../../types';

interface BulkImportModalProps {
  onClose: () => void;
  onImport: (words: Omit<VocabWord, 'id' | 'isCustom'>[]) => void;
}

export const BulkImportModal: React.FC<BulkImportModalProps> = ({
  onClose,
  onImport,
}) => {
  const [topicId, setTopicId] = useState('custom');
  const [level, setLevel] = useState<VocabLevel>('B2');
  const [rawText, setRawText] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      setError('Vui lòng dán ít nhất 1 dòng từ vựng theo định dạng: từ | nghĩa tiếng Việt');
      return;
    }

    const parsed: Omit<VocabWord, 'id' | 'isCustom'>[] = [];

    for (const line of lines) {
      const parts = line.includes('|')
        ? line.split('|').map((s) => s.trim())
        : line.includes('\t')
        ? line.split('\t').map((s) => s.trim())
        : line.split(' - ').map((s) => s.trim());

      const word = parts[0];
      const meaning = parts[1];
      if (!word || !meaning) continue;

      const example =
        parts[2] || `I practiced using "${word}" in my VSTEP preparation today.`;
      const ipa = parts[3] || `/${word.toLowerCase()}/`;

      parsed.push({
        topicId,
        word,
        ipa,
        pos: 'n/v',
        level,
        meaning,
        example,
        exampleVi: `Ví dụ cho từ "${word}".`,
        collocations: [],
      });
    }

    if (parsed.length === 0) {
      setError(
        'Không tách được dòng hợp lệ nào. Mỗi dòng cần có dấu | (hoặc Tab hoặc " - "), ví dụ: resilient | kiên cường'
      );
      return;
    }

    onImport(parsed);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="ui-card w-full max-w-xl rounded-2xl overflow-hidden"
        style={{ boxShadow: 'var(--shadow-float)' }}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-hairline)]">
          <h3 className="font-medium text-[var(--text-primary)] text-base flex items-center gap-2">
            <Upload className="w-4 h-4 text-[var(--text-muted)]" />
            Nhập nhanh hàng loạt từ mới
          </h3>
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="text-xs text-[var(--negative)] bg-[var(--negative-soft)] border border-[var(--border-hairline)] rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Lưu vào chủ đề
              </label>
              <select
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                className="ui-input w-full h-9 px-3 text-sm"
              >
                <option value="custom">Từ vựng cá nhân</option>
                {VOCAB_TOPICS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.titleVi}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Trình độ mặc định
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as VocabLevel)}
                className="ui-input w-full h-9 px-3 text-sm"
              >
                <option value="B1">B1</option>
                <option value="B2">B2</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Dán danh sách từ (mỗi dòng 1 từ:{' '}
              <code className="font-mono">từ | nghĩa | ví dụ</code>)
            </label>
            <textarea
              rows={7}
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                setError('');
              }}
              placeholder={
                'resilient | kiên cường, phục hồi nhanh | Resilient communities recover faster after storms.\n' +
                'prioritize | ưu tiên | Students must prioritize sleep before exams.\n' +
                'versatile | đa năng, linh hoạt'
              }
              className="ui-input w-full px-3 py-2.5 text-xs sm:text-sm font-mono"
            />
            <p className="text-xs text-[var(--text-muted)]">
              Hỗ trợ dán từ Excel/Google Sheets (tách cột bằng Tab), dấu{' '}
              <code className="font-mono">|</code> hoặc{' '}
              <code className="font-mono"> - </code>.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="ui-btn-secondary h-9 px-4 rounded-lg text-sm font-medium cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="ui-btn-primary h-9 px-4 rounded-lg text-sm font-medium cursor-pointer"
            >
              Nhập tất cả từ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
