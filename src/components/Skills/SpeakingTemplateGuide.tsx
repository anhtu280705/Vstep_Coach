import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { speakText } from '../../utils/tts';

interface SpeakingTemplateGuideProps {
  guideId: string;
}

const Slot: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="inline-block px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-medium mx-0.5">
    [{children}]
  </span>
);

const SpeakButton: React.FC<{ text: string; label?: string }> = ({
  text,
  label,
}) => {
  const { state } = useApp();
  return (
    <button
      type="button"
      onClick={() =>
        speakText(text, {
          accent: state.settings.ttsAccent,
          rate: state.settings.ttsRate,
        })
      }
      title={`Nghe phát âm: ${text}`}
      className="inline-flex items-center gap-1 h-7 px-2 rounded-md text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors cursor-pointer shrink-0"
    >
      <Volume2 className="w-3.5 h-3.5" />
      {label && <span>{label}</span>}
    </button>
  );
};

const CopyButton: React.FC<{ text: string }> = ({ text }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer shrink-0"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-[var(--positive)]" />
          <span className="text-[var(--positive)]">Đã chép</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5" />
          <span>Chép</span>
        </>
      )}
    </button>
  );
};

const P1_EXAMPLES = [
  {
    id: 'music',
    topic: 'Music',
    question: 'Why do you like listening to music?',
    rows: [
      {
        step: 'B1',
        en: 'Well, to be honest, I would say listening to music is my favorite hobby.',
      },
      {
        step: 'B2',
        en: 'The main reason is that it helps me relax and learn new things.',
      },
      {
        step: 'B3',
        en: 'For example, I often listen to US-UK pop music with my sister at home when I have free time.',
      },
      {
        step: 'B4',
        en: 'So, yeah, it makes me feel really happy.',
      },
    ],
  },
  {
    id: 'weekend',
    topic: 'Weekend',
    question: 'Where do you often go on weekends?',
    rows: [
      {
        step: 'B1',
        en: 'Well, to be honest, I would say I often go to the shopping mall on weekends.',
      },
      {
        step: 'B2',
        en: 'The main reason is that it helps me buy necessary things and relax.',
      },
      {
        step: 'B3',
        en: 'For example, I often go shopping with my mom at Vincom Center when I have free time.',
      },
      {
        step: 'B4',
        en: 'So, yeah, it makes me feel really happy being with my mom.',
      },
    ],
  },
  {
    id: 'reading',
    topic: 'Reading',
    question: 'Why do you like reading books?',
    rows: [
      {
        step: 'B1',
        en: 'Well, to be honest, I would say I really enjoy reading books.',
      },
      {
        step: 'B2',
        en: 'The main reason is that it helps me improve my knowledge and relax.',
      },
      {
        step: 'B3',
        en: 'For example, I often read books with my friends at the library when I have free time.',
      },
      {
        step: 'B4',
        en: 'So, yeah, it makes me feel really useful.',
      },
    ],
  },
] as const;

const P1_VERBS = [
  { word: 'improve', meaning: 'cải thiện', phrase: 'improve my knowledge' },
  { word: 'explore', meaning: 'khám phá', phrase: 'explore new ideas & culture' },
  { word: 'develop', meaning: 'phát triển', phrase: 'develop communication skills' },
  { word: 'save', meaning: 'tiết kiệm', phrase: 'save time and money' },
  { word: 'prepare', meaning: 'chuẩn bị', phrase: 'prepare for my future career' },
  { word: 'relax', meaning: 'thư giãn', phrase: 'relax after a long day' },
  { word: 'reduce', meaning: 'giảm bớt', phrase: 'reduce stress quickly' },
  { word: 'enjoy', meaning: 'tận hưởng', phrase: 'enjoy the beauty of nature' },
];

const P1_ADJS = [
  {
    word: 'useful',
    group: 'Cảm xúc / Đánh giá',
    note: 'hữu ích (lưu ý đọc rõ âm /s/)',
  },
  {
    word: 'comfortable',
    group: 'Cảm xúc',
    note: 'thoải mái (đọc 3 âm tiết /ˈkʌmf.tə.bəl/)',
  },
  { word: 'beneficial', group: 'Lợi ích', note: 'có lợi cho sức khỏe/học tập' },
  { word: 'valuable', group: 'Lợi ích', note: 'quý giá, bổ ích' },
  { word: 'essential', group: 'Mức độ', note: 'thiết yếu (essential things)' },
  { word: 'rewarding', group: 'Cảm xúc', note: 'xứng đáng, mang lại niềm vui' },
  { word: 'convenient', group: 'Thực tế', note: 'tiện lợi (dùng tốt cho Part 2)' },
  { word: 'affordable', group: 'Thực tế', note: 'giá cả phải chăng' },
  { word: 'peaceful', group: 'Cảm xúc', note: 'bình yên, nhẹ nhàng' },
  { word: 'energetic', group: 'Cảm xúc', note: 'tràn đầy năng lượng' },
];

const Part1Guide: React.FC = () => {
  const { navigateTo } = useApp();
  const [vocabTab, setVocabTab] = useState<'verbs' | 'adjs'>('verbs');
  const [exampleId, setExampleId] = useState<'music' | 'weekend' | 'reading'>('music');

  const curExample =
    P1_EXAMPLES.find((e) => e.id === exampleId) ?? P1_EXAMPLES[0];
  const fullSampleText = curExample.rows.map((r) => r.en).join(' ');

  return (
    <div className="space-y-6">
      {/* Section 1: 4-step Formula Table */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            1. Bảng công thức 4 bước (lắp cho mọi câu Part 1)
          </h3>
          <CopyButton
            text={[
              '1. Well, to be honest, I would say [trả lời thẳng].',
              '2. The main reason is that it helps me [V1] and [V2].',
              '3. For example, I often [hoạt động] with [Who] at/in [Where] when [When].',
              '4. So, yeah, it makes me feel really [tính từ].',
            ].join('\n')}
          />
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-raised)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                <th className="py-2.5 px-3 w-28">Bước</th>
                <th className="py-2.5 px-3">Khung câu học thuộc + Ô điền</th>
                <th className="py-2.5 px-3 w-52">Mẹo lắp nhanh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-xs sm:text-sm">
              <tr className="bg-[var(--bg-card)]">
                <td className="py-3 px-3 align-top font-mono font-semibold text-[var(--accent)] whitespace-nowrap">
                  B1 · Trả lời
                </td>
                <td className="py-3 px-3 text-[var(--text-primary)] leading-relaxed">
                  Well, to be honest, I would say <Slot>trả lời thẳng</Slot>.
                </td>
                <td className="py-3 px-3 text-xs text-[var(--text-secondary)] align-top">
                  Hỏi gì đáp nấy (Yes/No, Who, Where, Why)
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-3 px-3 align-top font-mono font-semibold text-[var(--accent)] whitespace-nowrap">
                  B2 · Lý do
                </td>
                <td className="py-3 px-3 text-[var(--text-primary)] leading-relaxed">
                  The main reason is that it helps me <Slot>V1</Slot> and{' '}
                  <Slot>V2</Slot>.
                </td>
                <td className="py-3 px-3 text-xs text-[var(--text-secondary)] align-top">
                  Chọn 2 động từ từ bảng Vũ khí bên dưới
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-3 px-3 align-top font-mono font-semibold text-[var(--accent)] whitespace-nowrap">
                  B3 · Ví dụ
                </td>
                <td className="py-3 px-3 text-[var(--text-primary)] leading-relaxed">
                  For example, I often <Slot>hoạt động</Slot> with{' '}
                  <Slot>Who</Slot> at/in <Slot>Where</Slot> when{' '}
                  <Slot>When</Slot>.
                </td>
                <td className="py-3 px-3 text-xs text-[var(--text-secondary)] align-top">
                  Ghép đủ 3 chữ Wh: Ai · Ở đâu · Khi nào
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-3 px-3 align-top font-mono font-semibold text-[var(--accent)] whitespace-nowrap">
                  B4 · Cảm xúc
                </td>
                <td className="py-3 px-3 text-[var(--text-primary)] leading-relaxed">
                  So, yeah, it makes me feel really <Slot>tính từ</Slot>.
                </td>
                <td className="py-3 px-3 text-xs text-[var(--text-secondary)] align-top">
                  Chốt bằng 1 tính từ tích cực
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 2: Versatile Vocabulary Table with Tabs */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" />
            2. Bảng &ldquo;Vũ khí&rdquo; từ vựng vạn năng (lắp trực tiếp)
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigateTo({ tab: 'grammar', itemId: 'speaking-18-words' })}
              className="h-8 px-2.5 rounded-lg text-xs font-medium border border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)] hover:border-[var(--accent)] inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>Luyện đặt câu theo chủ đề</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <div className="inline-flex bg-[var(--bg-raised)] border border-[var(--border-hairline)] p-0.5 rounded-lg gap-1">
            <button
              type="button"
              onClick={() => setVocabTab('verbs')}
              className={`h-7 px-3 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                vocabTab === 'verbs'
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
              }`}
            >
              8 Động từ (lắp B2)
            </button>
            <button
              type="button"
              onClick={() => setVocabTab('adjs')}
              className={`h-7 px-3 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                vocabTab === 'adjs'
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
              }`}
            >
              10 Tính từ (lắp B4 &amp; Part 2)
            </button>
          </div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] overflow-x-auto">
          {vocabTab === 'verbs' ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-raised)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                  <th className="py-2 px-3">Động từ</th>
                  <th className="py-2 px-3">Nghĩa</th>
                  <th className="py-2 px-3">Cụm lắp sẵn sau &ldquo;helps me&rdquo;</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] text-xs sm:text-sm">
                {P1_VERBS.map((v) => (
                  <tr key={v.word} className="bg-[var(--bg-card)]">
                    <td className="py-2 px-3 font-semibold text-[var(--text-primary)]">
                      <div className="inline-flex items-center gap-1">
                        <span>{v.word}</span>
                        <SpeakButton text={v.word} />
                      </div>
                    </td>
                    <td className="py-2 px-3 text-[var(--text-secondary)]">
                      {v.meaning}
                    </td>
                    <td className="py-2 px-3 font-mono text-xs text-[var(--text-primary)]">
                      {v.phrase}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-raised)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                  <th className="py-2 px-3">Tính từ</th>
                  <th className="py-2 px-3 w-36">Nhóm</th>
                  <th className="py-2 px-3">Nghĩa &amp; Lưu ý phát âm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] text-xs sm:text-sm">
                {P1_ADJS.map((a) => (
                  <tr key={a.word} className="bg-[var(--bg-card)]">
                    <td className="py-2 px-3 font-semibold text-[var(--text-primary)]">
                      <div className="inline-flex items-center gap-1">
                        <span>{a.word}</span>
                        <SpeakButton text={a.word} />
                      </div>
                    </td>
                    <td className="py-2 px-3">
                      <span className="ui-chip">{a.group}</span>
                    </td>
                    <td className="py-2 px-3 text-xs text-[var(--text-secondary)]">
                      {a.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Section 3: Worked Examples Mapped 1-to-1 to 4 Steps */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            3. Ví dụ lắp đúng 4 bước (chọn đề mẫu)
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {P1_EXAMPLES.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => setExampleId(ex.id)}
                className={`h-7 px-3 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                  exampleId === ex.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {ex.topic}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-raised)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-hairline)]">
            <div className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
              Câu hỏi: &ldquo;{curExample.question}&rdquo;
            </div>
            <div className="flex items-center gap-1.5">
              <SpeakButton text={fullSampleText} label="Nghe mẫu" />
              <CopyButton text={fullSampleText} />
            </div>
          </div>
          <div className="space-y-2">
            {curExample.rows.map((r) => (
              <div key={r.step} className="flex items-start gap-2.5 text-xs sm:text-sm">
                <span className="font-mono font-semibold text-xs px-2 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[var(--accent)] shrink-0 mt-0.5">
                  {r.step}
                </span>
                <span className="text-[var(--text-primary)] leading-relaxed">
                  {r.en}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 4: Compact 2-line Traps */}
      <div className="hue-pink hue-bg-soft rounded-xl border border-[var(--border-hairline)] p-3.5 space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold hue-text">
          <AlertCircle className="w-3.5 h-3.5" />
          2 lỗi dễ mất điểm cần tránh
        </div>
        <ul className="text-xs text-[var(--text-secondary)] space-y-1 list-disc pl-4">
          <li>
            Trả lời cụt (&ldquo;It is very good / happy&rdquo;) hoặc dịch từng chữ từ tiếng Việt khiến bị khựng.
          </li>
          <li>
            Nuốt âm cuối <code className="text-[var(--text-primary)]">/s/</code> ở{' '}
            <strong className="text-[var(--text-primary)]">useful</strong> và đọc thừa âm tiết ở{' '}
            <strong className="text-[var(--text-primary)]">comfortable</strong> (đọc 3 âm:{' '}
            <code className="text-[var(--text-primary)]">/ˈkʌmf.tə.bəl/</code>).
          </li>
        </ul>
      </div>
    </div>
  );
};

const P2_STRUCTURES = [
  {
    num: '1',
    formula: 'It is + [adj] + to V',
    example: 'It is convenient to use public transport in a city.',
  },
  {
    num: '2',
    formula: '[X] + can help + people + V',
    example: 'Reading books can help people improve their vocabulary.',
  },
  {
    num: '3',
    formula: 'By + V-ing, people can + V',
    example: 'By exercising regularly, people can stay healthy and reduce stress.',
  },
  {
    num: '4',
    formula: '[X] + allows / enables + people + to V',
    example: 'Public transport allows people to save money and avoid traffic jams.',
  },
  {
    num: '5',
    formula: 'Not only is it [adj], but it also [V]',
    example: 'Not only is it affordable, but it also helps reduce traffic congestion.',
  },
];

const P2_SAMPLE_ROWS = [
  {
    part: 'Mở bài',
    text: 'Well, among the three options, I would say public transport is the best choice.',
  },
  {
    part: 'Chọn · Ý 1',
    text: 'One major benefit is that it is affordable and environmentally friendly. It helps people save money on daily travel.',
  },
  {
    part: 'Chọn · Ý 2',
    text: 'Not only is it practical, but it also helps reduce traffic congestion in cities.',
  },
  {
    part: 'Loại B (Ô tô)',
    text: 'On the other hand, I wouldn’t choose a private car because it is too expensive.',
  },
  {
    part: 'Loại C (Xe máy)',
    text: 'Similarly, riding a motorbike is less comfortable in bad weather.',
  },
  {
    part: 'Kết bài',
    text: 'Therefore, public transport is the most suitable decision.',
  },
];

const Part2Guide: React.FC = () => {
  const fullP2Sample = P2_SAMPLE_ROWS.map((r) => r.text).join(' ');

  return (
    <div className="space-y-6">
      {/* Section 1: 1-Minute Prep Map */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
          1. Sơ đồ 1 phút ghi nháp nhanh (không viết cả câu)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3 space-y-1">
            <div className="text-xs font-semibold text-[var(--accent)]">
              Cột 1 · CHỌN phương án A
            </div>
            <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Viết <strong className="text-[var(--text-primary)]">2 lợi ích</strong> +{' '}
              <strong className="text-[var(--text-primary)]">kết quả</strong> (rẻ, tiện, tiết kiệm thời gian).
            </div>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-raised)] p-3 space-y-1">
            <div className="text-xs font-semibold text-[var(--text-primary)]">
              Cột 2 · LOẠI phương án B
            </div>
            <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Ghi <strong className="text-[var(--text-primary)]">1 nhược điểm</strong> rõ nhất (đắt tiền, mất thời gian).
            </div>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-raised)] p-3 space-y-1">
            <div className="text-xs font-semibold text-[var(--text-primary)]">
              Cột 3 · LOẠI phương án C
            </div>
            <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Ghi <strong className="text-[var(--text-primary)]">1 nhược điểm</strong> khác (bất tiện, không hợp đối tượng).
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: 6-Sentence Speaking Frame Table */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            2. Bảng khung nói 6 câu chuẩn (lắp mọi đề Part 2)
          </h3>
          <CopyButton
            text={[
              'Among the three options, I would say [Option A] is the best choice.',
              'One major benefit of [Option A] is that it is [tính từ]. It helps people [V...].',
              'Another advantage is that it allows people to [V...]. Not only is it [tính từ], but it also [V...].',
              'On the other hand, I wouldn’t choose [Option B] because [nhược điểm B].',
              'Similarly, [Option C] is less practical because [nhược điểm C].',
              'Therefore, [Option A] is the most suitable option.',
            ].join('\n')}
          />
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-raised)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                <th className="py-2.5 px-3 w-28">Phần</th>
                <th className="py-2.5 px-3">Khung câu + Ô điền</th>
                <th className="py-2.5 px-3 w-20 text-right">Nhịp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-xs sm:text-sm">
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--accent)]">Mở bài</td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  Among the three options, I would say <Slot>Option A</Slot> is the best choice.
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-xs text-[var(--text-muted)]">~10s</td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--accent)]">Chọn · Ý 1</td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  One major benefit of <Slot>Option A</Slot> is that it is{' '}
                  <Slot>tính từ</Slot>. It helps people <Slot>kết quả</Slot>.
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-xs text-[var(--text-muted)]">~30s</td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--accent)]">Chọn · Ý 2</td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  Another advantage is that it allows people to <Slot>V...</Slot>. Not only is it{' '}
                  <Slot>tính từ</Slot>, but it also <Slot>V...</Slot>.
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-xs text-[var(--text-muted)]">~35s</td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--text-secondary)]">Loại B</td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  On the other hand, I wouldn’t choose <Slot>Option B</Slot> because{' '}
                  <Slot>nhược điểm</Slot>.
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-xs text-[var(--text-muted)]">~20s</td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--text-secondary)]">Loại C</td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  Similarly, <Slot>Option C</Slot> is less practical because{' '}
                  <Slot>nhược điểm</Slot>.
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-xs text-[var(--text-muted)]">~20s</td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--positive)]">Kết bài</td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  Therefore, <Slot>Option A</Slot> is the most suitable option.
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-xs text-[var(--text-muted)]">~10s</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 3: 5 Band-Boosting Structures Table */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
          3. Bảng 5 cấu trúc nâng điểm B2 dễ lắp
        </h3>
        <div className="rounded-xl border border-[var(--border-hairline)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-raised)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                <th className="py-2 px-3 w-10">#</th>
                <th className="py-2 px-3">Cấu trúc</th>
                <th className="py-2 px-3">Ví dụ áp dụng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-xs sm:text-sm">
              {P2_STRUCTURES.map((s) => (
                <tr key={s.num} className="bg-[var(--bg-card)]">
                  <td className="py-2.5 px-3 font-mono font-semibold text-[var(--accent)] align-top">
                    {s.num}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-xs text-[var(--text-primary)] font-medium align-top">
                    {s.formula}
                  </td>
                  <td className="py-2.5 px-3 text-xs text-[var(--text-secondary)]">
                    <div className="flex items-center justify-between gap-2">
                      <span>{s.example}</span>
                      <SpeakButton text={s.example} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 4: Worked Example */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-raised)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-hairline)]">
          <div className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
            4. Bài mẫu: Chọn phương tiện đi làm (Xe buýt công cộng / Ô tô riêng / Xe máy)
          </div>
          <div className="flex items-center gap-1.5">
            <SpeakButton text={fullP2Sample} label="Nghe mẫu" />
            <CopyButton text={fullP2Sample} />
          </div>
        </div>
        <div className="space-y-2">
          {P2_SAMPLE_ROWS.map((row) => (
            <div key={row.part} className="flex items-start gap-2.5 text-xs sm:text-sm">
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[var(--text-secondary)] w-24 text-center shrink-0 mt-0.5">
                {row.part}
              </span>
              <span className="text-[var(--text-primary)] leading-relaxed">
                {row.text}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const P3_SAMPLES = [
  {
    id: 'exercise',
    label: 'Doing exercise',
    q: 'What are the benefits of doing exercise?',
    text: 'Well, one major benefit of exercise is that it is beneficial for our health. By exercising regularly, people can stay fit and reduce stress. It is also a relaxing way to take a break from work or study.',
  },
  {
    id: 'english',
    label: 'Learning English',
    q: 'What are the advantages of learning English?',
    text: 'Well, one major benefit of learning English is that it can create more job opportunities. It is also valuable for traveling because people can communicate with foreigners more easily. Another advantage is that it allows learners to access more information online.',
  },
  {
    id: 'reading',
    label: 'Reading books',
    q: 'Why is reading books useful?',
    text: 'One major benefit of reading books is that it improves knowledge and vocabulary. This allows people to communicate and learn more effectively. By reading regularly, people can also relax after a busy day.',
  },
] as const;

const Part3Guide: React.FC = () => {
  const [sampleId, setSampleId] = useState<'exercise' | 'english' | 'reading'>('exercise');
  const curSample = P3_SAMPLES.find((s) => s.id === sampleId) ?? P3_SAMPLES[0];

  return (
    <div className="space-y-6">
      {/* Section 1: 3-Part Formula Flow */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
          1. Công thức vàng 3 vế cho mọi nhánh ý &amp; Follow-up
        </h3>
        <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-3.5 flex flex-wrap items-center justify-center sm:justify-start gap-2.5 text-xs sm:text-sm">
          <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-hairline)] font-semibold text-[var(--text-primary)]">
            1. Lợi ích chính (Main benefit)
          </span>
          <ArrowRight className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-hairline)] font-semibold text-[var(--text-primary)]">
            2. Lý do (Reason)
          </span>
          <ArrowRight className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-hairline)] font-semibold text-[var(--text-primary)]">
            3. Kết quả (This allows people to...)
          </span>
        </div>
      </div>

      {/* Section 2: 5-Row Outline Table */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            2. Bảng khung nối 4 ý trên sơ đồ (chỉ 5 dòng)
          </h3>
          <CopyButton
            text={[
              'Well, I would say [Chủ đề] brings several important benefits.',
              'One major benefit is that [Ý 1]. This allows people to [kết quả 1].',
              'Another advantage is that [Ý 2]. By [V-ing], people can [kết quả 2].',
              'Besides that, [Ý 3]. As a result, [kết quả 3].',
              'On top of that, I’d like to add [Ý tự nghĩ]. Therefore, [Chủ đề] is truly valuable in daily life.',
            ].join('\n')}
          />
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-raised)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                <th className="py-2.5 px-3 w-28">Vị trí</th>
                <th className="py-2.5 px-3">Khung câu + Ô điền</th>
                <th className="py-2.5 px-3 w-44">Mục tiêu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-xs sm:text-sm">
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--accent)]">Mở bài</td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  Well, I would say <Slot>Chủ đề</Slot> brings several important benefits.
                </td>
                <td className="py-2.5 px-3 text-xs text-[var(--text-secondary)]">
                  Nhắc lại câu trung tâm
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--accent)]">Ý 1</td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  One major benefit is that <Slot>Ý 1</Slot>. This allows people to{' '}
                  <Slot>V...</Slot>.
                </td>
                <td className="py-2.5 px-3 text-xs text-[var(--text-secondary)]">
                  Nêu ý + câu kết quả
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--accent)]">Ý 2</td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  Another advantage is that <Slot>Ý 2</Slot>. By <Slot>V-ing</Slot>, people can{' '}
                  <Slot>V...</Slot>.
                </td>
                <td className="py-2.5 px-3 text-xs text-[var(--text-secondary)]">
                  Đa dạng hóa câu
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--accent)]">Ý 3</td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  Besides that, <Slot>Ý 3</Slot>. As a result, <Slot>S + V...</Slot>.
                </td>
                <td className="py-2.5 px-3 text-xs text-[var(--text-secondary)]">
                  Chốt kết quả rõ ràng
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--positive)]">Ý mình + Kết</td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  On top of that, I’d like to add <Slot>Ý tự nghĩ</Slot>. Therefore,{' '}
                  <Slot>Chủ đề</Slot> is truly valuable in daily life.
                </td>
                <td className="py-2.5 px-3 text-xs text-[var(--text-secondary)]">
                  Hoàn tất Your own idea
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 3: 3-Column Connector Table */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
          3. Bảng cụm nối ngắn gọn theo chức năng
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-3.5 space-y-2">
            <div className="text-xs font-semibold text-[var(--accent)]">
              Mở ý chính (+ that)
            </div>
            <ul className="text-xs text-[var(--text-primary)] space-y-1 font-mono">
              <li>• One major benefit is that...</li>
              <li>• One clear advantage is that...</li>
              <li>• The main benefit is that...</li>
              <li>• One reason is that...</li>
            </ul>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-3.5 space-y-2">
            <div className="text-xs font-semibold text-[var(--accent)]">
              Thêm ý tiếp theo
            </div>
            <ul className="text-xs text-[var(--text-primary)] space-y-1 font-mono">
              <li>• Another advantage is that...</li>
              <li>• Besides that, ...</li>
              <li>• In addition, ...</li>
              <li>• On top of that, ...</li>
            </ul>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-3.5 space-y-2">
            <div className="text-xs font-semibold text-[var(--positive)]">
              Chốt kết quả
            </div>
            <ul className="text-xs text-[var(--text-primary)] space-y-1 font-mono">
              <li>• This allows people to...</li>
              <li>• This means that...</li>
              <li>• As a result, ...</li>
              <li>• Therefore, ...</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Section 4: Worked Examples + Good vs Bad Benchmark Table */}
      <div className="space-y-3">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-raised)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-hairline)]">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              4. Câu trả lời mẫu chuẩn B2 (cho ý &amp; Follow-up)
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {P3_SAMPLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSampleId(s.id)}
                  className={`h-7 px-3 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                    sampleId === s.id
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              Câu hỏi: &ldquo;{curSample.q}&rdquo;
            </div>
            <div className="flex items-center gap-1.5">
              <SpeakButton text={curSample.text} label="Nghe mẫu" />
              <CopyButton text={curSample.text} />
            </div>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
            {curSample.text}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-raised)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                <th className="py-2 px-3 w-36">Tiêu chí</th>
                <th className="py-2 px-3">Cách nói nên dùng vs cần tránh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-xs">
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--positive)]">
                  ✓ Nên nói (Đủ 3 vế)
                </td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  &ldquo;One major benefit of reading books is that it improves knowledge and vocabulary. This allows people to communicate more effectively.&rdquo;
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--hue-pink)]">
                  ✕ Tránh nói (Chung chung)
                </td>
                <td className="py-2.5 px-3 text-[var(--text-muted)] line-through">
                  &ldquo;Reading books is very good and has many benefits for everyone.&rdquo;
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const SpeakingTemplateGuide: React.FC<SpeakingTemplateGuideProps> = ({
  guideId,
}) => {
  if (guideId === 'speaking-part2') return <Part2Guide />;
  if (guideId === 'speaking-part3') return <Part3Guide />;
  return <Part1Guide />;
};
